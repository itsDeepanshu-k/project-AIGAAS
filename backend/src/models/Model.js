const mongoose = require("mongoose");

const modelSchema = new mongoose.Schema({
  orgId: { type: mongoose.Schema.Types.ObjectId, ref: "Organization" }, // Kiska model hai?
  name: String,
  type: { type: String, enum: ["LLM", "Vision", "QA", "Tabular"] },
  riskLevel: { type: String, enum: ["low", "medium", "high", "critical"] },
  sla: {
    minAccuracy: Number,
    maxLatencyMs: Number
  },
  status: { type: String, default: "active" }
});

module.exports = mongoose.model("Model", modelSchema);