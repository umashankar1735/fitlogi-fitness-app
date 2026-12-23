const express = require("express");
const router = express.Router();
const Workout = require("../models/Workout");
const { isMongoConnected } = require("../db");
const { loadStore, persistStore, makeId } = require("../store/fitlogiStore");

async function listWorkoutPlans(_req, res) {
  try {
    if (isMongoConnected()) {
      const plans = await Workout.find();
      return res.json(plans);
    }
    res.json(loadStore().workoutPlans);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch workout plans" });
  }
}

router.get("/", listWorkoutPlans);
router.get("/plans", listWorkoutPlans);

router.post("/", async (req, res) => {
  try {
    const payload = {
      title: req.body.title || req.body.name || "Custom Workout Plan",
      name: req.body.name || req.body.title || "Custom Workout Plan",
      description: req.body.description || "Structured workout program",
      duration: Number(req.body.duration) || 4,
      durationInWeeks: Number(req.body.duration) || 4,
      frequency: Number(req.body.frequency) || 3,
      level: req.body.level || "Intermediate",
      category: req.body.category || "Strength",
      rating: Number(req.body.rating) || 4.5,
      exercises: Array.isArray(req.body.exercises) ? req.body.exercises : [],
    };

    if (isMongoConnected()) {
      const created = await Workout.create(payload);
      return res.status(201).json(created);
    }

    const store = loadStore();
    const created = { _id: makeId(), ...payload };
    store.workoutPlans.unshift(created);
    persistStore();
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: "Failed to create workout plan" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (isMongoConnected()) {
      const deleted = await Workout.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Workout plan not found" });
      return res.json({ message: "Workout plan deleted successfully" });
    }

    const store = loadStore();
    const before = store.workoutPlans.length;
    store.workoutPlans = store.workoutPlans.filter((p) => p._id !== id);
    if (store.workoutPlans.length === before) {
      return res.status(404).json({ error: "Workout plan not found" });
    }
    persistStore();
    res.json({ message: "Workout plan deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete workout plan" });
  }
});

module.exports = router;
