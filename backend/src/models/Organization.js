const mongoose = require("mongoose");

const orgSchema = new mongoose.Schema({
  clerkOrgId: { type: String, required: true, unique: true }, // Clerk se aayegi
  name: { type: String, default: "New Organization" },
  industry: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Organization", orgSchema);