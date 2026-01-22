const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema({
  modelId: { type: mongoose.Schema.Types.ObjectId, ref: "Model", required: true },
  type: { type: String, default: "SLA_BREACH" }, 
  severity: { type: String, enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] },
  message: { type: String, required: true },
  resolved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Alert", alertSchema);