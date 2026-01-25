// port 8000 gunicorn
const express = require("express");
const connectDB = require("./config/db");

const monitoringRoutes = require("./routers/monitoring.routes");
const canaryRoutes = require("./routers/canary.routes");
const verifyClerkToken = require("./middlewares/auth.js");
const modelRoutes = require("./routers/models.routes");

const app = express();

//Middleware
app.use(express.json());

//mongoAtlas Connection
connectDB();

const cors = require('cors');
app.use(cors()); // Ye sabhi frontend requests allow kar dega // AIGAAS ka port usually 8080 ya 5173 hota hai

//Router
app.get("/health", verifyClerkToken, (req, res) => {//test
  res.json({ status: "AIGAAS Control Plane OK" });
});

app.use("/api/monitoring", monitoringRoutes);
app.use("/api/canary", canaryRoutes);
app.use("/api/models", modelRoutes);
app.use("/api/risk", require("./routers/risk.routes.js"));
app.use("/api/alerts", require("./routers/alerts.routes"));
app.use("/api/reports", require("./routers/reports.routes"));



module.exports = app;
