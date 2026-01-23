const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.js");
const controller = require("../controllers/report.controller.js");

router.get("/download/:modelId", auth, controller.downloadReport);

module.exports = router;