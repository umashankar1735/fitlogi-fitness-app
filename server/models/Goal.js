const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema({
  userId: { type: String, default: "demoUser" },
  title: { type: String, required: true },
  description: String,
  target: Number,
  unit: String,
  category: String,
  deadline: String,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.models.Goal || mongoose.model("Goal", goalSchema);
