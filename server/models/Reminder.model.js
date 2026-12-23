const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: String,
  medicineName: String,
  days: { type: [String], default: [] },
  date: String,
  time: String,
  note: String,
  taken: { type: Boolean, default: false },
});

module.exports = mongoose.models.Reminder || mongoose.model("Reminder", reminderSchema);
