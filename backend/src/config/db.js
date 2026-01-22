const mongoose = require("mongoose");
const logger = require("../utils/logger");


const connectDB = async () => {
  try {
    const server = await mongoose.connect(process.env.MONGO_URI, {
      dbName: "aigaas",
    });
    const db = server.connection;
    logger.info("MongoDB connected successfully!:", db.host, db.name, db.port);
  } catch (err) {
    logger.error("MongoDB connection error:", err.message);
    process.exit(1); //stop the app
  }
};

module.exports = connectDB;
