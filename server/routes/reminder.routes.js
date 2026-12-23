const express = require("express");
const router = express.Router();
const Reminder = require("../models/Reminder.model");
const { isMongoConnected } = require("../db");
const { loadStore, persistStore, makeId } = require("../store/fitlogiStore");

router.post("/", async (req, res) => {
  try {
    if (isMongoConnected()) {
      const saved = await Reminder.create(req.body);
      return res.status(201).json(saved);
    }
    const store = loadStore();
    const saved = { _id: makeId(), userId: req.body.userId || "demoUser", ...req.body };
    store.reminders.unshift(saved);
    persistStore();
    res.status(201).json(saved);
  } catch {
    res.status(500).json({ error: "Failed to add reminder" });
  }
});

router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    if (isMongoConnected()) {
      const reminders = await Reminder.find({ userId });
      return res.json(reminders);
    }
    res.json(loadStore().reminders.filter((r) => r.userId === userId));
  } catch {
    res.status(500).json({ error: "Failed to fetch reminders" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (isMongoConnected()) {
      const updated = await Reminder.findByIdAndUpdate(id, req.body, { new: true });
      if (!updated) return res.status(404).json({ error: "Reminder not found" });
      return res.json(updated);
    }
    const store = loadStore();
    const idx = store.reminders.findIndex((r) => r._id === id);
    if (idx === -1) return res.status(404).json({ error: "Reminder not found" });
    store.reminders[idx] = { ...store.reminders[idx], ...req.body, _id: id };
    persistStore();
    res.json(store.reminders[idx]);
  } catch {
    res.status(500).json({ error: "Failed to update reminder" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (isMongoConnected()) {
      const deleted = await Reminder.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Reminder not found" });
      return res.json({ message: "Deleted" });
    }
    const store = loadStore();
    const before = store.reminders.length;
    store.reminders = store.reminders.filter((r) => r._id !== id);
    if (store.reminders.length === before) {
      return res.status(404).json({ error: "Reminder not found" });
    }
    persistStore();
    res.json({ message: "Deleted" });
  } catch {
    res.status(500).json({ error: "Failed to delete reminder" });
  }
});

module.exports = router;
