const pythonService = require("../services/python.services");
const logger = require("../utils/logger");


// 1.Get Realtime Stats
const getDashboardStats = async (req, res) => {
  try {
    //fetching
    const metrics = await pythonService.getRealtimeMetrics();

    if (!metrics) {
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
      data: metrics, //metrics json data
    });
  } catch (err) {
    logger.error("Fetching error", err.message);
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
    if (!data || Object.keys(data).length === 0) {
      logger.warn("Python engine returned empty drift metrics");
      return res.status(204).json({//previous analysis result empty ({})
        success: true,
        message: "No drift data available at the moment",
        data: {}
      });
    }

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      data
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

    // Standard Industry Response Structure
    return res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    logger.error(`Bias Report Error: ${error.message}`);
    return res.status(500).json({ 
      success: false, 
      error: "Failed to retrieve bias metrics" 
    });
  }
};


module.exports = { getDashboardStats,getDriftAnalysis, getBiasReport};
