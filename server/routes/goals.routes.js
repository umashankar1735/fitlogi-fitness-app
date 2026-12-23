const express = require("express");
const router = express.Router();
const Goal = require("../models/Goal");
const { isMongoConnected } = require("../db");
const { loadStore, persistStore, makeId } = require("../store/fitlogiStore");

router.get("/", async (req, res) => {
  try {
    const userId = req.query.userId;
    if (isMongoConnected()) {
      const query = userId ? { userId } : {};
      const goals = await Goal.find(query).sort({ createdAt: -1 });
      return res.json(goals);
    }

    const allGoals = loadStore().goals;
    if (userId) {
      return res.json(allGoals.filter((g) => (g.userId || "demoUser") === userId));
    }
    res.json(allGoals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const payload = {
      userId: req.body.userId || "demoUser",
      title: (req.body.title || "").trim(),
      description: req.body.description || "",
      target: Number(req.body.target) || 0,
      unit: req.body.unit || "",
      category: req.body.category || "Habit Formation",
      deadline: req.body.deadline || "",
      createdAt: new Date().toISOString(),
    };

    if (!payload.title) {
      return res.status(400).json({ error: "Goal title is required" });
    }

    if (isMongoConnected()) {
      const created = await Goal.create(payload);
      return res.status(201).json(created);
    }

    const store = loadStore();
    const created = { _id: makeId(), ...payload };
    store.goals.unshift(created);
    persistStore();
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (isMongoConnected()) {
      const deleted = await Goal.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Goal not found" });
      return res.json({ message: "Goal deleted" });
    }

    const store = loadStore();
    const before = store.goals.length;
    store.goals = store.goals.filter((g) => g._id !== id);
    if (store.goals.length === before) {
      return res.status(404).json({ error: "Goal not found" });
    }
    persistStore();
    res.json({ message: "Goal deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
