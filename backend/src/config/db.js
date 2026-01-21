const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const server = await mongoose.connect(process.env.MONGO_URI, {
      dbName: "aigaas",
    });
    const db = server.connection;
    console.log("MongoDB connected successfully!:", db.host, db.name, db.port);
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    process.exit(1); //stop the app
  }
};

module.exports = connectDB;
