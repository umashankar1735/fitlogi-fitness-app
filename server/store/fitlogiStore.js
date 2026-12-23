const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

const SNAPSHOT_PATH = path.join(require("os").tmpdir(), "fitlogi-store.json");

function makeId() {
  return crypto.randomBytes(12).toString("hex");
}

function daysAgoIso(days) {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function createSeedDietFoods() {
  const raw = [
    // Fitness Diet Plan
    { name: "Grilled Chicken Breast", calories: 250, quantity: "1 piece", mealType: "lunch", goal: "fitness-dietplan" },
    { name: "Protein Shake", calories: 180, quantity: "1 glass", mealType: "breakfast", goal: "fitness-dietplan" },
    { name: "Oats with Fruits", calories: 200, quantity: "1 bowl", mealType: "breakfast", goal: "fitness-dietplan" },
    { name: "Quinoa Salad", calories: 220, quantity: "1 bowl", mealType: "lunch", goal: "fitness-dietplan" },
    { name: "Greek Yogurt", calories: 150, quantity: "1 cup", mealType: "snack", goal: "fitness-dietplan" },
    { name: "Mixed Nuts", calories: 100, quantity: "1 handful", mealType: "snack", goal: "fitness-dietplan" },
    { name: "Boiled Eggs", calories: 140, quantity: "2 eggs", mealType: "breakfast", goal: "fitness-dietplan" },
    { name: "Fruit Smoothie", calories: 160, quantity: "1 glass", mealType: "snack", goal: "fitness-dietplan" },
    { name: "Grilled Paneer", calories: 210, quantity: "1 plate", mealType: "dinner", goal: "fitness-dietplan" },
    { name: "Vegetable Soup", calories: 80, quantity: "1 bowl", mealType: "dinner", goal: "fitness-dietplan" },

    // GM Diet Plan
    { name: "Boiled Eggs", calories: 140, quantity: "2 eggs", mealType: "breakfast", goal: "gm-dietplan" },
    { name: "Tomato Soup", calories: 90, quantity: "1 bowl", mealType: "lunch", goal: "gm-dietplan" },
    { name: "Boiled Potato", calories: 120, quantity: "1 medium", mealType: "dinner", goal: "gm-dietplan" },
    { name: "Banana", calories: 100, quantity: "1 piece", mealType: "breakfast", goal: "gm-dietplan" },
    { name: "Brown Rice", calories: 220, quantity: "1 bowl", mealType: "lunch", goal: "gm-dietplan" },
    { name: "Watermelon", calories: 60, quantity: "1 slice", mealType: "snack", goal: "gm-dietplan" },
    { name: "Cabbage Soup", calories: 70, quantity: "1 bowl", mealType: "dinner", goal: "gm-dietplan" },
    { name: "Carrot Sticks", calories: 40, quantity: "1 cup", mealType: "snack", goal: "gm-dietplan" },
    { name: "Spinach Salad", calories: 90, quantity: "1 bowl", mealType: "lunch", goal: "gm-dietplan" },
    { name: "Mixed Fruit Bowl", calories: 120, quantity: "1 bowl", mealType: "breakfast", goal: "gm-dietplan" },

    // Night Diet Plan
    { name: "Steamed Veggies", calories: 100, quantity: "1 bowl", mealType: "dinner", goal: "night-dietplan" },
    { name: "Lentil Soup", calories: 130, quantity: "1 bowl", mealType: "dinner", goal: "night-dietplan" },
    { name: "Cucumber Salad", calories: 60, quantity: "1 bowl", mealType: "dinner", goal: "night-dietplan" },
    { name: "Grilled Fish", calories: 200, quantity: "1 fillet", mealType: "dinner", goal: "night-dietplan" },
    { name: "Tofu Stir Fry", calories: 150, quantity: "1 plate", mealType: "dinner", goal: "night-dietplan" },
    { name: "Zucchini Noodles", calories: 110, quantity: "1 bowl", mealType: "dinner", goal: "night-dietplan" },
    { name: "Pumpkin Soup", calories: 90, quantity: "1 bowl", mealType: "dinner", goal: "night-dietplan" },
    { name: "Baked Sweet Potato", calories: 120, quantity: "1 piece", mealType: "dinner", goal: "night-dietplan" },
    { name: "Avocado Salad", calories: 140, quantity: "1 bowl", mealType: "dinner", goal: "night-dietplan" },
    { name: "Cabbage Stir Fry", calories: 80, quantity: "1 plate", mealType: "dinner", goal: "night-dietplan" },

    // Strict Diet Plan
    { name: "Sprouts Salad", calories: 120, quantity: "1 bowl", mealType: "breakfast", goal: "strict-dietplan" },
    { name: "Green Tea", calories: 5, quantity: "1 cup", mealType: "snack", goal: "strict-dietplan" },
    { name: "Boiled Broccoli", calories: 50, quantity: "1 cup", mealType: "lunch", goal: "strict-dietplan" },
    { name: "Tofu Cubes", calories: 100, quantity: "1 bowl", mealType: "lunch", goal: "strict-dietplan" },
    { name: "Low-fat Milk", calories: 90, quantity: "1 glass", mealType: "breakfast", goal: "strict-dietplan" },
    { name: "Carrot Juice", calories: 80, quantity: "1 glass", mealType: "snack", goal: "strict-dietplan" },
    { name: "Bitter Gourd Curry", calories: 90, quantity: "1 bowl", mealType: "dinner", goal: "strict-dietplan" },
    { name: "Boiled Moong Dal", calories: 100, quantity: "1 bowl", mealType: "lunch", goal: "strict-dietplan" },
    { name: "Cabbage Soup", calories: 70, quantity: "1 bowl", mealType: "dinner", goal: "strict-dietplan" },
    { name: "Coconut Water", calories: 45, quantity: "1 glass", mealType: "snack", goal: "strict-dietplan" },

    // Weight Gain Diet Plan
    { name: "Banana Shake", calories: 180, quantity: "1 glass", mealType: "breakfast", goal: "weight gain diet plan" },
    { name: "Peanut Butter Toast", calories: 250, quantity: "2 slices", mealType: "breakfast", goal: "weight gain diet plan" },
    { name: "Paneer Paratha", calories: 300, quantity: "1 paratha", mealType: "lunch", goal: "weight gain diet plan" },
    { name: "Dry Fruits Mix", calories: 200, quantity: "1 handful", mealType: "snack", goal: "weight gain diet plan" },
    { name: "Boiled Chana", calories: 150, quantity: "1 bowl", mealType: "lunch", goal: "weight gain diet plan" },
    { name: "Protein Shake", calories: 250, quantity: "1 glass", mealType: "snack", goal: "weight gain diet plan" },
    { name: "Sweet Potato", calories: 120, quantity: "1 medium", mealType: "dinner", goal: "weight gain diet plan" },
    { name: "Paneer Tikka", calories: 220, quantity: "1 plate", mealType: "dinner", goal: "weight gain diet plan" },
    { name: "Almond Milk", calories: 100, quantity: "1 glass", mealType: "breakfast", goal: "weight gain diet plan" },
    { name: "Vegetable Pulao", calories: 280, quantity: "1 bowl", mealType: "lunch", goal: "weight gain diet plan" },

    // Weight Loose Diet Plan
    { name: "Cucumber Detox Water", calories: 30, quantity: "1 glass", mealType: "lunch", goal: "weight loose diet plan" },
    { name: "Low Cal Oats", calories: 150, quantity: "1 bowl", mealType: "breakfast", goal: "weight loose diet plan" },
    { name: "Fruit Salad", calories: 100, quantity: "1 bowl", mealType: "snack", goal: "weight loose diet plan" },
    { name: "Brown Bread Toast", calories: 120, quantity: "2 slices", mealType: "breakfast", goal: "weight loose diet plan" },
    { name: "Vegetable Soup", calories: 80, quantity: "1 bowl", mealType: "dinner", goal: "weight loose diet plan" },
    { name: "Boiled Lentils", calories: 130, quantity: "1 bowl", mealType: "lunch", goal: "weight loose diet plan" },
    { name: "Apple", calories: 95, quantity: "1 piece", mealType: "snack", goal: "weight loose diet plan" },
    { name: "Green Tea", calories: 5, quantity: "1 cup", mealType: "snack", goal: "weight loose diet plan" },
    { name: "Cabbage Stir Fry", calories: 90, quantity: "1 bowl", mealType: "dinner", goal: "weight loose diet plan" },
    { name: "Boiled Corn", calories: 100, quantity: "1 cup", mealType: "snack", goal: "weight loose diet plan" },
  ];

  return raw.map((item, idx) => ({ _id: `food-${idx + 1}`, ...item }));
}

function createSeedCalorieFoods() {
  return [
    { _id: "cf-1", name: "Oatmeal", calories: 150, protein: 6, carbs: 27, fat: 3, fiber: 4, category: "Breakfast" },
    { _id: "cf-2", name: "Scrambled Eggs", calories: 200, protein: 14, carbs: 2, fat: 15, fiber: 0, category: "Breakfast" },
    { _id: "cf-3", name: "Grilled Chicken", calories: 165, protein: 31, carbs: 0, fat: 4, fiber: 0, category: "Lunch" },
    { _id: "cf-4", name: "Brown Rice", calories: 216, protein: 5, carbs: 45, fat: 2, fiber: 4, category: "Lunch" },
    { _id: "cf-5", name: "Salmon Fillet", calories: 280, protein: 25, carbs: 0, fat: 20, fiber: 0, category: "Dinner" },
    { _id: "cf-6", name: "Quinoa Bowl", calories: 222, protein: 8, carbs: 39, fat: 4, fiber: 5, category: "Dinner" },
    { _id: "cf-7", name: "Greek Yogurt", calories: 130, protein: 11, carbs: 9, fat: 5, fiber: 0, category: "Snacks" },
    { _id: "cf-8", name: "Banana", calories: 105, protein: 1, carbs: 27, fat: 0, fiber: 3, category: "Snacks" },
    { _id: "cf-9", name: "Almonds", calories: 164, protein: 6, carbs: 6, fat: 14, fiber: 4, category: "Snacks" },
    { _id: "cf-10", name: "Green Tea", calories: 2, protein: 0, carbs: 0, fat: 0, fiber: 0, category: "Beverages" },
    { _id: "cf-11", name: "Protein Shake", calories: 200, protein: 25, carbs: 10, fat: 5, fiber: 2, category: "Beverages" },
    { _id: "cf-12", name: "Sweet Potato", calories: 180, protein: 4, carbs: 41, fat: 0, fiber: 6, category: "Lunch" },
    { _id: "cf-13", name: "Avocado Toast", calories: 250, protein: 8, carbs: 30, fat: 12, fiber: 8, category: "Breakfast" },
    { _id: "cf-14", name: "Caesar Salad", calories: 320, protein: 12, carbs: 18, fat: 22, fiber: 4, category: "Lunch" },
    { _id: "cf-15", name: "Paneer Tikka", calories: 280, protein: 18, carbs: 12, fat: 18, fiber: 2, category: "Dinner" },
  ];
}

function createSeedWorkoutPlans() {
  return [
    {
      _id: "plan-1",
      title: "Upper Body Strength Builder",
      name: "Upper Body Strength Builder",
      description: "Progressive overload compound lifts targeting chest, back, shoulders, and arms.",
      duration: 6,
      durationInWeeks: 6,
      frequency: 4,
      level: "Intermediate",
      category: "Strength",
      goal: "Strength",
      type: "Gym",
      rating: 4.9,
      exercises: [
        { name: "Deadlifts", duration: "3 sets x 8 reps", calories: 180, rating: 4.9, description: "Builds back and posterior chain strength." },
        { name: "Bench Press", duration: "4 sets x 8 reps", calories: 160, rating: 4.7, description: "Targets chest, anterior delts, and triceps." },
        { name: "Pull-Ups", duration: "3 sets x 10 reps", calories: 120, rating: 4.8, description: "Strengthens lats and grip endurance." },
      ],
    },
    {
      _id: "plan-2",
      title: "HIIT Fat Burn Express",
      name: "HIIT Fat Burn Express",
      description: "High-intensity interval conditioning to torch calories and sharpen metabolic fitness.",
      duration: 4,
      durationInWeeks: 4,
      frequency: 5,
      level: "Intermediate",
      category: "Cardio",
      goal: "Weight Loss",
      type: "Home / Gym",
      rating: 4.7,
      exercises: [
        { name: "Running Intervals", duration: "30 mins", calories: 300, rating: 4.7, description: "Alternating sprint bursts and active recovery." },
        { name: "Jump Rope", duration: "15 mins", calories: 200, rating: 4.5, description: "Full-body cardio that boosts coordination." },
      ],
    },
    {
      _id: "plan-3",
      title: "Morning Yoga & Mobility Flow",
      name: "Morning Yoga & Mobility Flow",
      description: "Guided mobility, posture correction, and deep breathing sequences for joint longevity.",
      duration: 3,
      durationInWeeks: 3,
      frequency: 5,
      level: "Beginner",
      category: "Flexibility",
      goal: "Flexibility",
      type: "Yoga",
      rating: 4.8,
      exercises: [
        { name: "Sun Salutation", duration: "20 mins", calories: 100, rating: 4.8, description: "Improves posture and full-body flexibility." },
        { name: "Box Breathing & Stretch", duration: "10 mins", calories: 50, rating: 4.4, description: "Lowers stress and improves recovery." },
      ],
    },
    {
      _id: "plan-4",
      title: "Endurance Runner Conditioning",
      name: "Endurance Runner Conditioning",
      description: "Aerobic base-building cycling and zone-2 running progression for stamina.",
      duration: 5,
      durationInWeeks: 5,
      frequency: 4,
      level: "Beginner",
      category: "Cardio",
      goal: "Cardio",
      type: "Outdoor / Gym",
      rating: 4.6,
      exercises: [
        { name: "Stationary Cycling", duration: "30 mins", calories: 250, rating: 4.6, description: "Low-impact leg endurance builder." },
        { name: "Incline Treadmill Walk", duration: "25 mins", calories: 180, rating: 4.3, description: "Strengthens calves and cardiovascular base." },
      ],
    },
    {
      _id: "plan-5",
      title: "Full Body Power Foundation",
      name: "Full Body Power Foundation",
      description: "Three-day total-body strength hypertrophy split with balanced push-pull volume.",
      duration: 8,
      durationInWeeks: 8,
      frequency: 3,
      level: "Advanced",
      category: "Strength",
      goal: "Strength",
      type: "Gym",
      rating: 4.9,
      exercises: [
        { name: "Barbell Back Squats", duration: "4 sets x 6 reps", calories: 210, rating: 4.9, description: "Primary lower-body power builder." },
        { name: "Overhead Shoulder Press", duration: "3 sets x 8 reps", calories: 140, rating: 4.6, description: "Builds shoulder stability and upper pressing power." },
      ],
    },
    {
      _id: "plan-6",
      title: "Core Recovery & Decompression",
      name: "Core Recovery & Decompression",
      description: "Active recovery routine relieving lower-back stiffness while tightening deep core stabilizers.",
      duration: 4,
      durationInWeeks: 4,
      frequency: 3,
      level: "Beginner",
      category: "Flexibility",
      goal: "Flexibility",
      type: "Home",
      rating: 4.5,
      exercises: [
        { name: "Plank & Bird-Dog Flow", duration: "15 mins", calories: 95, rating: 4.5, description: "Core bracing without spinal compression." },
        { name: "Hamstring & Hip Release", duration: "15 mins", calories: 60, rating: 4.4, description: "Releases tight posterior chain muscles." },
      ],
    },
  ];
}

function createSeedExercises() {
  const templates = [
    { name: "Morning Interval Run", category: "Cardio", duration: 35, calories: 340, date: daysAgoIso(0) },
    { name: "Incline Push-Ups & Dips", category: "Strength", duration: 25, calories: 190, date: daysAgoIso(0) },
    { name: "Sun Salutation Yoga", category: "Flexibility", duration: 20, calories: 95, date: daysAgoIso(1) },
    { name: "Zone 2 Stationary Cycling", category: "Cardio", duration: 40, calories: 320, date: daysAgoIso(2) },
    { name: "Deadlifts & Barbell Rows", category: "Strength", duration: 45, calories: 360, date: daysAgoIso(4) },
  ];

  const rows = [];
  for (const userId of ["user123", "demoUser"]) {
    templates.forEach((item, idx) => {
      rows.push({
        _id: `ex-${userId}-${idx + 1}`,
        userId,
        ...item,
      });
    });
  }
  return rows;
}

function createSeedProgressLogs() {
  const templates = [
    { date: daysAgoIso(5), workoutName: "Foundation Strength", exercises: "Squats, Lunges, Plank Holds", durationMinutes: 40, caloriesBurned: 290, notes: "Strong depth on squats" },
    { date: daysAgoIso(4), workoutName: "Tempo Outdoor Run", exercises: "5K Run, Cool-down Stretch", durationMinutes: 35, caloriesBurned: 340, notes: "Steady breathing pace" },
    { date: daysAgoIso(3), workoutName: "Upper Body Push", exercises: "Bench Press, Shoulder Press, Dips", durationMinutes: 50, caloriesBurned: 375, notes: "New bench rep PR" },
    { date: daysAgoIso(2), workoutName: "Mobility & Core", exercises: "Sun Salutation, Bird-Dog, Deadbugs", durationMinutes: 25, caloriesBurned: 130, notes: "Felt refreshed afterward" },
    { date: daysAgoIso(1), workoutName: "HIIT Circuit", exercises: "Jump Rope, Kettlebell Swings, Burpees", durationMinutes: 38, caloriesBurned: 410, notes: "High sweat session" },
    { date: daysAgoIso(0), workoutName: "Morning Cardio & Core", exercises: "Running, Mountain Climbers, Planks", durationMinutes: 42, caloriesBurned: 380, notes: "Consistent morning energy" },
  ];

  const rows = [];
  for (const userId of ["demoUser", "user123"]) {
    templates.forEach((item, idx) => {
      rows.push({
        _id: `prog-${userId}-${idx + 1}`,
        userId,
        ...item,
      });
    });
  }
  return rows;
}

function createSeedGoals() {
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  const deadlineA = nextMonth.toISOString().slice(0, 10);
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  const deadlineB = nextMonth.toISOString().slice(0, 10);

  return [
    {
      _id: "goal-1",
      userId: "demoUser",
      title: "Run 5K Under 24 Minutes",
      description: "Build aerobic speed through weekly interval sprints and tempo runs.",
      target: 24,
      unit: "minutes",
      category: "Endurance",
      deadline: deadlineA,
      createdAt: daysAgoIso(6),
    },
    {
      _id: "goal-2",
      userId: "demoUser",
      title: "Bench Press Body Weight",
      description: "Progressive chest & triceps strength block four days a week.",
      target: 75,
      unit: "kg",
      category: "Muscle Gain",
      deadline: deadlineB,
      createdAt: daysAgoIso(5),
    },
    {
      _id: "goal-3",
      userId: "demoUser",
      title: "Daily Step Consistency",
      description: "Hit 10,000 steps per day paired with balanced protein meals.",
      target: 10000,
      unit: "steps",
      category: "Habit Formation",
      deadline: deadlineA,
      createdAt: daysAgoIso(3),
    },
  ];
}

function createInitialStore() {
  const passwordHash = bcrypt.hashSync("fitlogi123", 10);
  return {
    dietFoods: createSeedDietFoods(),
    calorieFoods: createSeedCalorieFoods(),
    workoutPlans: createSeedWorkoutPlans(),
    exercises: createSeedExercises(),
    progressLogs: createSeedProgressLogs(),
    goals: createSeedGoals(),
    bmiRecords: [
      { _id: "bmi-1", name: "Uma Shankar", height: 174, weight: 70, bmi: 23.1, category: "Normal", createdAt: daysAgoIso(2) },
    ],
    reminders: [
      { _id: "rem-1", userId: "demoUser", title: "Evening Mobility Flow", time: "18:30", days: ["Mon", "Wed", "Fri"], note: "15 mins stretching" },
    ],
    users: [
      { _id: "demoUser", id: "demoUser", name: "Uma Shankar", email: "demo@fitlogi.app", password: passwordHash },
    ],
  };
}

let store = null;

function loadStore() {
  if (store) return store;
  try {
    if (fs.existsSync(SNAPSHOT_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, "utf8"));
      if (parsed && Array.isArray(parsed.dietFoods) && Array.isArray(parsed.workoutPlans)) {
        if (Array.isArray(parsed.goals)) {
          parsed.goals = parsed.goals.map((g) => ({ userId: "demoUser", ...g }));
        }
        store = parsed;
        return store;
      }
    }
  } catch {
    // Ignore stale temp snapshots and fall back to fresh seed data.
  }
  store = createInitialStore();
  return store;
}

function persistStore() {
  try {
    if (store) {
      fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(store), "utf8");
    }
  } catch {
    // Temp file persistence is best-effort for warm server restarts.
  }
}

module.exports = {
  loadStore,
  persistStore,
  makeId,
  createSeedDietFoods,
  createSeedWorkoutPlans,
  createSeedCalorieFoods,
};
