const express = require("express");
const router = express.Router();
const verifyClerkToken = require("../middlewares/auth.js");
const controller = require("../controllers/risk.controller");

router.get("/status/:modelId", verifyClerkToken, controller.getRiskStatus);

module.exports = router;