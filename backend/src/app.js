// port 8000 gunicorn
const express = require("express");
const connectDB = require("./config/db");

const monitoringRoutes = require("./routers/monitoring.routes");
const canaryRoutes = require("./routers/canary.routes");
const verifyClerkToken = require("./middlewares/auth.js");

const app = express();

//Middleware
app.use(express.json());

//mongoAtlas Connection
connectDB();

//Router
// app.use("/api/monitoring", monitoringRoutes);
// app.use("/api/canary", canaryRoutes);

//test
app.get("/health", verifyClerkToken, (req, res) => {
  res.json({ status: "AIGAAS Control Plane OK" });
});

module.exports = app;
