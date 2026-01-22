const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const controller = require("../controllers/alerts.controller");

router.get("/feed", auth, controller.getAlertFeed);

module.exports = router;