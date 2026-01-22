const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const controller = require("../controllers/models.controller");

router.post("/register", auth, controller.registerModel);
router.get("/", auth, controller.listModels);

module.exports = router;
