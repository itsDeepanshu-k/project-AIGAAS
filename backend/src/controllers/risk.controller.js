const Model = require("../models/Model");
const Alert = require("../models/Alert.js");
const pythonService = require("../services/python.services.js");
const { computeRisk } = require("../services/risk.service");
const emailService = require("../services/email.service");

exports.getRiskStatus = async (req, res) => {
  try {
    const { modelId } = req.params;

    // 1. Mongo se Model ki SLA uthao
    const model = await Model.findById(modelId);
    if (!model) return res.status(404).json({ success: false, message: "Model not found" });

    // 2. Python se Live Metrics mangwao
    const metrics = await pythonService.getRealtimeMetrics();

    // 3. Risk Compute karo
    const riskAnalysis = computeRisk(metrics, model.sla);

    if (riskAnalysis.riskLevel === "HIGH" || riskAnalysis.riskLevel === "CRITICAL") {
    // Proactive Alerting
    await emailService.sendRiskAlert(model.name, riskAnalysis);//email send
    
    // Yahan hum dashboard ke liye ek flag bhi bhej sakte hain
    riskAnalysis.emailSent = true; 
}

    // 4. Agar Breach hua, toh DB mein Alert save karo (for history)
    if (riskAnalysis.breaches.length > 0) {
      await Alert.create({
        modelId: model._id,
        severity: riskAnalysis.riskLevel,
        message: riskAnalysis.breaches[0].msg // Pehla main breach save karlo
      });
    }

    res.status(200).json({
      success: true,
      data: {
        modelName: model.name,
        ...riskAnalysis,
        timestamp: new Date()
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};