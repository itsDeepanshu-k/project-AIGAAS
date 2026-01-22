const Alert = require("../models/Alert.js");

// Saare latest alerts dikhane ke liye
exports.getAlertFeed = async (req, res) => {
  try {
    const alerts = await Alert.find()
      .populate("modelId", "name") // Model ka naam bhi saath mein
      .sort({ createdAt: -1 })    // Latest alerts
      .limit(30);                // Top 30 alerts

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};