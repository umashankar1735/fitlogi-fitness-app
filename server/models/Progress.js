const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    date: { type: Date, default: Date.now, required: true },
    workoutName: { type: String, required: true },
    durationMinutes: { type: Number, default: 0 },
    caloriesBurned: { type: Number, default: 0 },
    // Supports either comma-separated exercise text from Progress UI or structured objects.
    exercises: { type: mongoose.Schema.Types.Mixed, default: "" },
    notes: { type: String },
  },
  { timestamps: true }
);

progressSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.models.Progress || mongoose.model("Progress", progressSchema);
