const express = require("express");
const router = express.Router();
const { getDashboardStats, getDriftAnalysis, getBiasReport } = require("../controllers/monitoring.controller");
const verifyClerkToken = require("../middlewares/auth");


router.get("/realtime", verifyClerkToken, getDashboardStats);//   /api/monitoring/stats (checked)
router.get("/drift", verifyClerkToken, getDriftAnalysis);
router.get("/bias", verifyClerkToken, getBiasReport)


// ML model se prediction lene ke liye (Frontend se data aayega)
// router.post("/predict", verifyClerkToken, getPrediction);

module.exports = router;