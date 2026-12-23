const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

const { connectDatabase, getDbMode } = require("./db");
const { loadStore } = require("./store/fitlogiStore");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const app = express();

app.use(cors());
app.use(express.json());

// Pre-warm seeded data store on startup so API routes respond immediately.
loadStore();

const exerciseRoutes = require("./routes/exerciseRoutes");
const workoutPlanRoutes = require("./routes/workout.routes");
const goalRoutes = require("./routes/goals.routes");
const foodRoutes = require("./routes/food.routes");
const reminderRoutes = require("./routes/reminder.routes");
const progressRoutes = require("./routes/progress.routes");
const bmiRoutes = require("./routes/bmi.routes");
const authRoutes = require("./routes/auth");
const authMiddleware = require("./middleware/authMiddleware");

app.get("/", (_req, res) => {
  res.json({
    ok: true,
    service: "fitlogi-api",
    mode: getDbMode(),
  });
});

app.get("/health", (_req, res) => {
  const s = loadStore();
  res.json({
    ok: true,
    service: "fitlogi-api",
    mode: getDbMode(),
    counts: {
      workoutPlans: s.workoutPlans.length,
      dietFoods: s.dietFoods.length,
      calorieFoods: s.calorieFoods.length,
      exercises: s.exercises.length,
      progressLogs: s.progressLogs.length,
      goals: s.goals.length,
    },
  });
});

app.use("/api/exercises", exerciseRoutes);
app.use("/api/workout-plans", workoutPlanRoutes);
app.use("/api/plans", workoutPlanRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/bmi", bmiRoutes);
app.use("/api/auth", authRoutes);

app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({ message: "Welcome, authenticated user!", user: req.user });
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found" });
});

const PORT = process.env.PORT || 5002;

connectDatabase().then((mode) => {
  app.listen(PORT, () => {
    console.log(`FitLogi API listening on port ${PORT} (${mode})`);
  });
});
