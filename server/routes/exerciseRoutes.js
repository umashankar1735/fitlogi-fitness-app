const express = require("express");
const router = express.Router();
const Exercise = require("../models/Exercise");
const { isMongoConnected } = require("../db");
const { loadStore, persistStore, makeId } = require("../store/fitlogiStore");

router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    if (isMongoConnected()) {
      const exercises = await Exercise.find({ userId }).sort({ date: -1 });
      return res.json(exercises);
    }

    const store = loadStore();
    const exercises = store.exercises
      .filter((ex) => ex.userId === userId)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(exercises);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const payload = {
      userId: req.body.userId || "user123",
      name: (req.body.name || "").trim(),
      category: req.body.category || "Other",
      duration: Number(req.body.duration) || 0,
      calories: Number(req.body.calories) || 0,
      date: req.body.date ? new Date(req.body.date).toISOString() : new Date().toISOString(),
    };

    if (!payload.name) {
      return res.status(400).json({ error: "Exercise name is required" });
    }

    if (isMongoConnected()) {
      const created = await Exercise.create(payload);
      return res.status(201).json(created);
    }

    const store = loadStore();
    const created = { _id: makeId(), ...payload };
    store.exercises.unshift(created);
    persistStore();
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = {
      ...(req.body.name !== undefined && { name: String(req.body.name).trim() }),
      ...(req.body.category !== undefined && { category: req.body.category }),
      ...(req.body.duration !== undefined && { duration: Number(req.body.duration) || 0 }),
      ...(req.body.calories !== undefined && { calories: Number(req.body.calories) || 0 }),
      ...(req.body.date !== undefined && { date: new Date(req.body.date).toISOString() }),
    };

    if (isMongoConnected()) {
      const updated = await Exercise.findByIdAndUpdate(id, updates, { new: true });
      if (!updated) return res.status(404).json({ error: "Exercise not found" });
      return res.json(updated);
    }

    const store = loadStore();
    const idx = store.exercises.findIndex((ex) => ex._id === id);
    if (idx === -1) return res.status(404).json({ error: "Exercise not found" });
    store.exercises[idx] = { ...store.exercises[idx], ...updates, _id: id };
    persistStore();
    res.json(store.exercises[idx]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (isMongoConnected()) {
      const deleted = await Exercise.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Exercise not found" });
      return res.json({ message: "Exercise deleted" });
    }

    const store = loadStore();
    const before = store.exercises.length;
    store.exercises = store.exercises.filter((ex) => ex._id !== id);
    if (store.exercises.length === before) {
      return res.status(404).json({ error: "Exercise not found" });
    }
    persistStore();
    res.json({ message: "Exercise deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
