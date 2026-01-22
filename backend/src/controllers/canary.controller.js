const pythonService = require("../services/python.services");
const logger = require("../utils/logger");

// Trigger Canary (POST - Action only)
const triggerCanary = async (req, res) => {
  try {
    logger.info(`Canary cycle triggered by user: ${req.user.id}`);
    const result = await pythonService.runCanary();
    
    res.status(200).json({
      success: true,
      message: "Canary analysis started successfully",
      details: result || "No extra details returned from engine",
    });
  } catch (error) {
    logger.error("Canary Trigger Error:", error.message);
    res.status(500).json({ success: false, error: "Failed to start canary" });
  }
};
module.exports = {triggerCanary,}