const Progress = require("../models/Progress");
const { isMongoConnected } = require("../db");
const { loadStore, persistStore, makeId } = require("../store/fitlogiStore");

function normalizeWorkoutPayload(body) {
  return {
    userId: body.userId || "demoUser",
    date: body.date ? new Date(body.date).toISOString() : new Date().toISOString(),
    workoutName: (body.workoutName || "").trim(),
    exercises: body.exercises ?? "",
    durationMinutes: Number(body.durationMinutes) || 0,
    caloriesBurned: Number(body.caloriesBurned) || 0,
    notes: body.notes || "",
  };
}

/**
 * Compute weekly duration, calories, and logged workout entries for /progress/:userId.
 */
exports.getDashboardProgress = async (req, res) => {
  try {
    const { userId } = req.params;
    let workouts;

    if (isMongoConnected()) {
      workouts = await Progress.find({ userId }).sort({ date: -1 }).lean();
    } else {
      const store = loadStore();
      workouts = store.progressLogs
        .filter((w) => w.userId === userId)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    res.json({ workouts });
  } catch (err) {
    res.status(500).json({ message: "Failed to get progress data", error: err.message });
  }
};

exports.logWorkout = async (req, res) => {
  try {
    const payload = normalizeWorkoutPayload(req.body);
    if (!payload.workoutName) {
      return res.status(400).json({ message: "Workout name is required" });
    }

    if (isMongoConnected()) {
      const newEntry = await Progress.create(payload);
      return res.status(201).json({ message: "Workout logged successfully", progress: newEntry });
    }

    const store = loadStore();
    const newEntry = { _id: makeId(), ...payload, createdAt: new Date().toISOString() };
    store.progressLogs.unshift(newEntry);
    persistStore();
    res.status(201).json({ message: "Workout logged successfully", progress: newEntry });
  } catch (error) {
    res.status(500).json({ message: "Error logging workout", error: error.message });
  }
};

exports.addProgress = exports.logWorkout;

exports.getUserProgress = async (req, res) => {
  try {
    const { userId } = req.params;
    if (isMongoConnected()) {
      const progress = await Progress.find({ userId }).sort({ date: -1 });
      return res.json(progress);
    }
    const store = loadStore();
    const progress = store.progressLogs
      .filter((w) => w.userId === userId)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(progress);
  } catch (err) {
    res.status(500).json({ message: "Failed to get user progress", error: err.message });
  }
};

exports.filterByDateRange = async (req, res) => {
  const { userId } = req.params;
  const { startDate, endDate } = req.query;

  try {
    if (isMongoConnected()) {
      const data = await Progress.find({
        userId,
        date: { $gte: new Date(startDate), $lte: new Date(endDate) },
      }).sort({ date: 1 });
      return res.json(data);
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const store = loadStore();
    const data = store.progressLogs
      .filter((w) => {
        if (w.userId !== userId) return false;
        const d = new Date(w.date);
        return d >= start && d <= end;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to filter by date range", error: err.message });
  }
};

exports.getWeeklySummary = async (req, res) => {
  const { userId } = req.params;
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - 6);
  startOfWeek.setHours(0, 0, 0, 0);

  try {
    const logs = isMongoConnected()
      ? await Progress.find({ userId, date: { $gte: startOfWeek } })
      : loadStore().progressLogs.filter(
          (w) => w.userId === userId && new Date(w.date) >= startOfWeek
        );

    const totalMinutes = logs.reduce((sum, item) => sum + (Number(item.durationMinutes) || 0), 0);
    const totalCalories = logs.reduce((sum, item) => sum + (Number(item.caloriesBurned) || 0), 0);

    res.json({
      totalMinutes,
      avgCalories: logs.length > 0 ? Math.round(totalCalories / logs.length) : 0,
      daysTracked: logs.length,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to get weekly summary", error: err.message });
  }
};

exports.updateProgress = async (req, res) => {
  try {
    const { id } = req.params;
    if (isMongoConnected()) {
      const updated = await Progress.findByIdAndUpdate(id, req.body, { new: true });
      if (!updated) return res.status(404).json({ message: "Workout not found" });
      return res.json(updated);
    }

    const store = loadStore();
    const idx = store.progressLogs.findIndex((item) => item._id === id);
    if (idx === -1) return res.status(404).json({ message: "Workout not found" });
    store.progressLogs[idx] = { ...store.progressLogs[idx], ...req.body, _id: id };
    persistStore();
    res.json(store.progressLogs[idx]);
  } catch (err) {
    res.status(500).json({ message: "Failed to update workout", error: err.message });
  }
};

exports.deleteProgress = async (req, res) => {
  try {
    const { id } = req.params;
    if (isMongoConnected()) {
      const deleted = await Progress.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: "Workout not found" });
      return res.json({ message: "Workout deleted" });
    }

    const store = loadStore();
    const before = store.progressLogs.length;
    store.progressLogs = store.progressLogs.filter((item) => item._id !== id);
    if (store.progressLogs.length === before) {
      return res.status(404).json({ message: "Workout not found" });
    }
    persistStore();
    res.json({ message: "Workout deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete workout", error: err.message });
  }
};
