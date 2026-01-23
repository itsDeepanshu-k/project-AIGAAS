const Model = require("../models/Model");
const Alert = require("../models/Alert");
const python = require("./python.service");
const { computeRisk } = require("./risk.service");

async function prepareReportData(modelId) {
  const model = await Model.findById(modelId).populate("orgId");
  if (!model) throw new Error("Model not found");

  // Parallel fetching for performance
  const [realtime, drift, bias] = await Promise.all([
    python.getRealtimeMetrics(),
    python.getDriftMetrics(),
    python.getBiasMetrics()
  ]);

  const risk = computeRisk({ realtime, drift, bias }, model.sla);
  const alerts = await Alert.find({ modelId }).sort({ createdAt: -1 }).limit(10);

  return {
    model,
    metrics: { realtime, drift, bias },
    risk,
    alerts,
    generatedAt: new Date().toLocaleString()
  };
}

module.exports = { prepareReportData };