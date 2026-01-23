const axios = require("axios");
const logger = require("../utils/logger");
const PYTHON_BASE_URL = process.env.PYTHON_BASE_URL;

async function callPython(endpoint, method = "GET", data = null) {
  try {
    const res = await axios({
      url: `${PYTHON_BASE_URL}${endpoint}`,
      method,
      data,
      timeout: 90000, //Hanging state avoid
    });
    return res.data;
  } catch (err) {
    if (err.response) {
      logger.error("Python Server Replied with Error:", err.response.data);
    } else {
      // Agar Python server tak request pahuchi hi nahi (Network issue)
      logger.error("Request failed to reach Python:", err.message);
    }
  }
}

module.exports = {
  getRealtimeMetrics: () => callPython("/metrics/realtime"),//done
  getDriftMetrics: () => callPython("/metrics/drift"),//done..
  getBiasMetrics: () => callPython("/metrics/bias"),//done..
  runCanary: () => callPython("/run-canary", "POST"),//done
  predict: () => callPython("/predict"),
};
