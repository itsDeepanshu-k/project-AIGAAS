const pythonService = require("../services/python.service");
const logger = require("../utils/logger");

// Trigger Canary (POST - Action only)
const triggerCanary = async (req, res) => {
  try {
    logger.info(`Canary cycle triggered by user: ${req.user.id}`);
    const result = await pythonService.runCanary();

    const failed = !result
      || (result.results && result.results.status === "failed");

    if (failed) {
      logger.warn("Python canary returned failure or no result");
      return res.status(502).json({
        success: false,
        error: "Canary run failed or Python engine unreachable",
        details: result?.results || null,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Canary analysis started successfully",
      details: result.results || result,
    });
  } catch (error) {
    logger.error("Canary Trigger Error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Failed to start canary",
    });
  }
};
module.exports = {triggerCanary,}