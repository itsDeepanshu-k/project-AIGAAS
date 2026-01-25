const pythonService = require("../services/python.service");
const logger = require("../utils/logger");
const Model = require("../models/Model");

// 1.Get Realtime Stats
const getDashboardStats = async (req, res) => {
  try {
    //fetching
    const metrics = await pythonService.getRealtimeMetrics();

    if (!metrics || metrics.status === "no_data") {
      logger.warn("Failed to fetch metrics from Python Engine");
      return res.status(502).json({//bcz realtime me data nhe aarha 
        success: false,
        message: "Failed to fetch metrics from Python Engine",
      });
    }

    logger.info("metrics from Python: ", metrics);
    
    return res.status(200).json({
      success: true,
      user: req.user.id, // from auth middleware
      data: metrics, //raw metrics json data from Python
    });
  } catch (err) {
    logger.error("Fetching error", err.message);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch dashboard metrics",
    });
  }
};

/**
 * @desc    Fetch Model Drift Metrics from Python Engine
 * @route   GET /api/monitoring/drift
 **/
const getDriftAnalysis = async (req, res) => {
  try {
    logger.info(`Drift analysis requested by user: ${req.user.id}`);

    const data = await pythonService.getDriftMetrics();

    // Edge Case: Check if Python returned empty or null data
    if (!data || Object.keys(data).length === 0 || data.status === "no_data") {
      logger.warn("Python engine returned empty drift metrics");
      return res.status(204).json({
        success: true,
        message: "No drift data available at the moment",
        data: {}
      });
    }

    // Transform for frontend: DriftScoreChart expects data.driftTrend, AccuracyTrendChart expects data.accuracyTrend
    const driftTrend = [
      {
        time: "Baseline",
        drift: 0,
        similarity: (data.baseline && data.baseline.avg_similarity) ?? 0.9,
      },
      {
        time: "Current",
        drift: Math.abs((data.drift && data.drift.similarity_change) ?? 0),
        similarity: (data.current && data.current.avg_similarity) ?? 0.9,
      },
    ];
    const accuracyTrend = [
      { time: "Baseline", accuracy: (data.baseline && data.baseline.accuracy) ?? 90 },
      { time: "Current", accuracy: (data.current && data.current.accuracy) ?? 90 },
    ];
    const dataWithTrend = { ...data, driftTrend, accuracyTrend };

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      data: dataWithTrend,
    });

  } catch (error) {
    // Error Handling: Distinguish between Timeout and Server Errors
    const statusCode = error.code === 'ECONNABORTED' ? 504 : 500;
    logger.error(`Drift Analysis Error [${statusCode}]: ${error.message}`);
    
    return res.status(statusCode).json({
      success: false,
      error: statusCode === 504 ? "Python engine timed out" : "Internal Server Error"
    });
  }
};

/**
 * @desc    Fetch Fairness/Bias Reports
 * @route   GET /api/monitoring/bias
 * @access  Private
 */
const getBiasReport = async (req, res) => {
  try {
    const data = await pythonService.getBiasMetrics();

    if (!data || data.status === "no_data") {
      logger.warn("Python engine returned no bias data");
      return res.status(502).json({
        success: false,
        error: "No bias metrics available. Run canary to generate data.",
      });
    }

    // Transform for frontend: BiasTopicChart expects data.biasMetrics array of { topic, accuracy }
    const topicAccuracy = data.topic_accuracy || {};
    const biasMetrics = Object.entries(topicAccuracy).map(([topic, accuracy]) => ({
      topic: topic.charAt(0).toUpperCase() + topic.slice(1),
      accuracy: typeof accuracy === "number" ? accuracy : 0,
    }));
    const dataWithBiasMetrics = { ...data, biasMetrics };

    return res.status(200).json({
      success: true,
      data: dataWithBiasMetrics,
    });
  } catch (error) {
    logger.error(`Bias Report Error: ${error.message}`);
    return res.status(500).json({
      success: false,
      error: "Failed to retrieve bias metrics",
    });
  }
};

/**
 * @desc    Get metrics for newly registered model with SLA validation
 * @route   GET /api/monitoring/model/:modelId
 * @access  Private
 */
const getModelMetricsWithSLA = async (req, res) => {
  try {
    const { modelId } = req.params;
    
    // Fetch the model to get SLA requirements
    const model = await Model.findById(modelId);
    if (!model) {
      return res.status(404).json({
        success: false,
        message: "Model not found"
      });
    }

    // Get realtime metrics from Python
    const metrics = await pythonService.getRealtimeMetrics();
    
    if (!metrics || metrics.status === "no_data") {
      return res.status(502).json({
        success: false,
        message: "Failed to fetch metrics from Python Engine"
      });
    }

    // Validate metrics against SLA
    const slaValidation = {
      accuracySLA: {
        required: model.sla.minAccuracy,
        actual: metrics.accuracy_percent,
        passed: metrics.accuracy_percent >= model.sla.minAccuracy
      },
      latencySLA: {
        required: model.sla.maxLatencyMs,
        actual: metrics.avg_latency_ms,
        passed: metrics.avg_latency_ms <= model.sla.maxLatencyMs
      },
      overallSLAStatus: (metrics.accuracy_percent >= model.sla.minAccuracy) && 
                        (metrics.avg_latency_ms <= model.sla.maxLatencyMs)
    };

    logger.info(`SLA Validation for model ${model.name}:`, slaValidation);

    return res.status(200).json({
      success: true,
      model: {
        id: model._id,
        name: model.name,
        type: model.type,
        riskLevel: model.riskLevel,
        sla: model.sla
      },
      metrics: metrics,
      slaValidation: slaValidation,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error(`Model Metrics Error: ${error.message}`);
    return res.status(500).json({
      success: false,
      error: "Failed to retrieve model metrics"
    });
  }
};

module.exports = { getDashboardStats, getDriftAnalysis, getBiasReport, getModelMetricsWithSLA };
