const express = require("express");
const router = express.Router();
const { triggerCanary } = require("../controllers/canary.controller");
const verifyClerkToken = require("../middlewares/auth");

//   --- POST Routes (Action trigger karne ya data bhejne ke liye) ---

// Canary deployment cycle shuru karne ke liye
router.post("/run-canary", verifyClerkToken, triggerCanary); //(checked)

module.exports = router;