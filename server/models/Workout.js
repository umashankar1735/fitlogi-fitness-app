const mongoose = require("mongoose");

const workoutSchema = new mongoose.Schema({
  title: { type: String, required: true },
  name: String,
  description: String,
  duration: Number,
  durationInWeeks: Number,
  frequency: Number,
  level: String,
  category: String,
  day: String,
  type: String,
  goal: String,
  rating: { type: Number, default: 4.5 },
  image: String,
  exercises: [
    {
      name: String,
      duration: String,
      calories: Number,
      rating: Number,
      description: String,
    },
  ],
});

module.exports = mongoose.models.Workout || mongoose.model("Workout", workoutSchema);
