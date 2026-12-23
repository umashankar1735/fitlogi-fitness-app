import axios from "axios";
import { API_BASE } from "../config";

const LOCAL_STORE_KEY = "fitlogi_fallback_store_v1";

function daysAgoIso(days) {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function makeId(prefix = "local") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const GOAL_KEY_MAP = {
  weightgaindietplan: "weight gain diet plan",
  weightloosedietplan: "weight loose diet plan",
  weightlossdietplan: "weight loose diet plan",
  strictdietplan: "strict-dietplan",
  nightdietplan: "night-dietplan",
  gmdietplan: "gm-dietplan",
  fitnessdietplan: "fitness-dietplan",
};

const SEED_CALORIE_FOODS = [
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

const SEED_DIET_FOODS = [
  { _id: "df-1", name: "Grilled Chicken Breast", calories: 250, quantity: "1 piece", mealType: "lunch", goal: "fitness-dietplan" },
  { _id: "df-2", name: "Protein Shake", calories: 180, quantity: "1 glass", mealType: "breakfast", goal: "fitness-dietplan" },
  { _id: "df-3", name: "Oats with Fruits", calories: 200, quantity: "1 bowl", mealType: "breakfast", goal: "fitness-dietplan" },
  { _id: "df-4", name: "Quinoa Salad", calories: 220, quantity: "1 bowl", mealType: "lunch", goal: "fitness-dietplan" },
  { _id: "df-5", name: "Greek Yogurt", calories: 150, quantity: "1 cup", mealType: "snack", goal: "fitness-dietplan" },
  { _id: "df-6", name: "Mixed Nuts", calories: 100, quantity: "1 handful", mealType: "snack", goal: "fitness-dietplan" },
  { _id: "df-7", name: "Boiled Eggs", calories: 140, quantity: "2 eggs", mealType: "breakfast", goal: "fitness-dietplan" },
  { _id: "df-8", name: "Fruit Smoothie", calories: 160, quantity: "1 glass", mealType: "snack", goal: "fitness-dietplan" },
  { _id: "df-9", name: "Grilled Paneer", calories: 210, quantity: "1 plate", mealType: "dinner", goal: "fitness-dietplan" },
  { _id: "df-10", name: "Vegetable Soup", calories: 80, quantity: "1 bowl", mealType: "dinner", goal: "fitness-dietplan" },
  { _id: "df-11", name: "Boiled Eggs", calories: 140, quantity: "2 eggs", mealType: "breakfast", goal: "gm-dietplan" },
  { _id: "df-12", name: "Tomato Soup", calories: 90, quantity: "1 bowl", mealType: "lunch", goal: "gm-dietplan" },
  { _id: "df-13", name: "Boiled Potato", calories: 120, quantity: "1 medium", mealType: "dinner", goal: "gm-dietplan" },
  { _id: "df-14", name: "Banana", calories: 100, quantity: "1 piece", mealType: "breakfast", goal: "gm-dietplan" },
  { _id: "df-15", name: "Brown Rice", calories: 220, quantity: "1 bowl", mealType: "lunch", goal: "gm-dietplan" },
  { _id: "df-16", name: "Watermelon", calories: 60, quantity: "1 slice", mealType: "snack", goal: "gm-dietplan" },
  { _id: "df-17", name: "Cabbage Soup", calories: 70, quantity: "1 bowl", mealType: "dinner", goal: "gm-dietplan" },
  { _id: "df-18", name: "Carrot Sticks", calories: 40, quantity: "1 cup", mealType: "snack", goal: "gm-dietplan" },
  { _id: "df-19", name: "Spinach Salad", calories: 90, quantity: "1 bowl", mealType: "lunch", goal: "gm-dietplan" },
  { _id: "df-20", name: "Mixed Fruit Bowl", calories: 120, quantity: "1 bowl", mealType: "breakfast", goal: "gm-dietplan" },
  { _id: "df-21", name: "Steamed Veggies", calories: 100, quantity: "1 bowl", mealType: "dinner", goal: "night-dietplan" },
  { _id: "df-22", name: "Lentil Soup", calories: 130, quantity: "1 bowl", mealType: "dinner", goal: "night-dietplan" },
  { _id: "df-23", name: "Cucumber Salad", calories: 60, quantity: "1 bowl", mealType: "dinner", goal: "night-dietplan" },
  { _id: "df-24", name: "Grilled Fish", calories: 200, quantity: "1 fillet", mealType: "dinner", goal: "night-dietplan" },
  { _id: "df-25", name: "Tofu Stir Fry", calories: 150, quantity: "1 plate", mealType: "dinner", goal: "night-dietplan" },
  { _id: "df-26", name: "Zucchini Noodles", calories: 110, quantity: "1 bowl", mealType: "dinner", goal: "night-dietplan" },
  { _id: "df-27", name: "Pumpkin Soup", calories: 90, quantity: "1 bowl", mealType: "dinner", goal: "night-dietplan" },
  { _id: "df-28", name: "Baked Sweet Potato", calories: 120, quantity: "1 piece", mealType: "dinner", goal: "night-dietplan" },
  { _id: "df-29", name: "Avocado Salad", calories: 140, quantity: "1 bowl", mealType: "dinner", goal: "night-dietplan" },
  { _id: "df-30", name: "Cabbage Stir Fry", calories: 80, quantity: "1 plate", mealType: "dinner", goal: "night-dietplan" },
  { _id: "df-31", name: "Sprouts Salad", calories: 120, quantity: "1 bowl", mealType: "breakfast", goal: "strict-dietplan" },
  { _id: "df-32", name: "Green Tea", calories: 5, quantity: "1 cup", mealType: "snack", goal: "strict-dietplan" },
  { _id: "df-33", name: "Boiled Broccoli", calories: 50, quantity: "1 cup", mealType: "lunch", goal: "strict-dietplan" },
  { _id: "df-34", name: "Tofu Cubes", calories: 100, quantity: "1 bowl", mealType: "lunch", goal: "strict-dietplan" },
  { _id: "df-35", name: "Low-fat Milk", calories: 90, quantity: "1 glass", mealType: "breakfast", goal: "strict-dietplan" },
  { _id: "df-36", name: "Carrot Juice", calories: 80, quantity: "1 glass", mealType: "snack", goal: "strict-dietplan" },
  { _id: "df-37", name: "Bitter Gourd Curry", calories: 90, quantity: "1 bowl", mealType: "dinner", goal: "strict-dietplan" },
  { _id: "df-38", name: "Boiled Moong Dal", calories: 100, quantity: "1 bowl", mealType: "lunch", goal: "strict-dietplan" },
  { _id: "df-39", name: "Cabbage Soup", calories: 70, quantity: "1 bowl", mealType: "dinner", goal: "strict-dietplan" },
  { _id: "df-40", name: "Coconut Water", calories: 45, quantity: "1 glass", mealType: "snack", goal: "strict-dietplan" },
  { _id: "df-41", name: "Banana Shake", calories: 180, quantity: "1 glass", mealType: "breakfast", goal: "weight gain diet plan" },
  { _id: "df-42", name: "Peanut Butter Toast", calories: 250, quantity: "2 slices", mealType: "breakfast", goal: "weight gain diet plan" },
  { _id: "df-43", name: "Paneer Paratha", calories: 300, quantity: "1 paratha", mealType: "lunch", goal: "weight gain diet plan" },
  { _id: "df-44", name: "Dry Fruits Mix", calories: 200, quantity: "1 handful", mealType: "snack", goal: "weight gain diet plan" },
  { _id: "df-45", name: "Boiled Chana", calories: 150, quantity: "1 bowl", mealType: "lunch", goal: "weight gain diet plan" },
  { _id: "df-46", name: "Protein Shake", calories: 250, quantity: "1 glass", mealType: "snack", goal: "weight gain diet plan" },
  { _id: "df-47", name: "Sweet Potato", calories: 120, quantity: "1 medium", mealType: "dinner", goal: "weight gain diet plan" },
  { _id: "df-48", name: "Paneer Tikka", calories: 220, quantity: "1 plate", mealType: "dinner", goal: "weight gain diet plan" },
  { _id: "df-49", name: "Almond Milk", calories: 100, quantity: "1 glass", mealType: "breakfast", goal: "weight gain diet plan" },
  { _id: "df-50", name: "Vegetable Pulao", calories: 280, quantity: "1 bowl", mealType: "lunch", goal: "weight gain diet plan" },
  { _id: "df-51", name: "Cucumber Detox Water", calories: 30, quantity: "1 glass", mealType: "lunch", goal: "weight loose diet plan" },
  { _id: "df-52", name: "Low Cal Oats", calories: 150, quantity: "1 bowl", mealType: "breakfast", goal: "weight loose diet plan" },
  { _id: "df-53", name: "Fruit Salad", calories: 100, quantity: "1 bowl", mealType: "snack", goal: "weight loose diet plan" },
  { _id: "df-54", name: "Brown Bread Toast", calories: 120, quantity: "2 slices", mealType: "breakfast", goal: "weight loose diet plan" },
  { _id: "df-55", name: "Vegetable Soup", calories: 80, quantity: "1 bowl", mealType: "dinner", goal: "weight loose diet plan" },
  { _id: "df-56", name: "Boiled Lentils", calories: 130, quantity: "1 bowl", mealType: "lunch", goal: "weight loose diet plan" },
  { _id: "df-57", name: "Apple", calories: 95, quantity: "1 piece", mealType: "snack", goal: "weight loose diet plan" },
  { _id: "df-58", name: "Green Tea", calories: 5, quantity: "1 cup", mealType: "snack", goal: "weight loose diet plan" },
  { _id: "df-59", name: "Cabbage Stir Fry", calories: 90, quantity: "1 bowl", mealType: "dinner", goal: "weight loose diet plan" },
  { _id: "df-60", name: "Boiled Corn", calories: 100, quantity: "1 cup", mealType: "snack", goal: "weight loose diet plan" },
];

function getInitialFallbackStore() {
  return {
    plans: [
      {
        _id: "plan-1",
        title: "Upper Body Strength Builder",
        description: "Progressive overload compound lifts targeting chest, back, shoulders, and arms.",
        duration: 6,
        frequency: 4,
        level: "Intermediate",
        category: "Strength",
        rating: 4.9,
      },
      {
        _id: "plan-2",
        title: "HIIT Fat Burn Express",
        description: "High-intensity interval conditioning to torch calories and sharpen metabolic fitness.",
        duration: 4,
        frequency: 5,
        level: "Intermediate",
        category: "Cardio",
        rating: 4.7,
      },
      {
        _id: "plan-3",
        title: "Morning Yoga & Mobility Flow",
        description: "Guided mobility, posture correction, and deep breathing sequences for joint longevity.",
        duration: 3,
        frequency: 5,
        level: "Beginner",
        category: "Flexibility",
        rating: 4.8,
      },
      {
        _id: "plan-4",
        title: "Endurance Runner Conditioning",
        description: "Aerobic base-building cycling and zone-2 running progression for stamina.",
        duration: 5,
        frequency: 4,
        level: "Beginner",
        category: "Cardio",
        rating: 4.6,
      },
      {
        _id: "plan-5",
        title: "Full Body Power Foundation",
        description: "Three-day total-body strength hypertrophy split with balanced push-pull volume.",
        duration: 8,
        frequency: 3,
        level: "Advanced",
        category: "Strength",
        rating: 4.9,
      },
      {
        _id: "plan-6",
        title: "Core Recovery & Decompression",
        description: "Active recovery routine relieving lower-back stiffness while tightening deep core stabilizers.",
        duration: 4,
        frequency: 3,
        level: "Beginner",
        category: "Flexibility",
        rating: 4.5,
      },
    ],
    exercises: [
      { _id: "ex-1", userId: "demoUser", name: "Morning Interval Run", category: "Cardio", duration: 35, calories: 340, date: daysAgoIso(0) },
      { _id: "ex-2", userId: "demoUser", name: "Incline Push-Ups & Dips", category: "Strength", duration: 25, calories: 190, date: daysAgoIso(0) },
      { _id: "ex-3", userId: "demoUser", name: "Sun Salutation Yoga", category: "Flexibility", duration: 20, calories: 95, date: daysAgoIso(1) },
      { _id: "ex-4", userId: "demoUser", name: "Zone 2 Stationary Cycling", category: "Cardio", duration: 40, calories: 320, date: daysAgoIso(2) },
    ],
    workouts: [
      { _id: "w-1", userId: "demoUser", date: daysAgoIso(5), workoutName: "Foundation Strength", exercises: "Squats, Lunges, Plank Holds", durationMinutes: 40, caloriesBurned: 290, notes: "Strong depth on squats" },
      { _id: "w-2", userId: "demoUser", date: daysAgoIso(4), workoutName: "Tempo Outdoor Run", exercises: "5K Run, Cool-down Stretch", durationMinutes: 35, caloriesBurned: 340, notes: "Steady breathing pace" },
      { _id: "w-3", userId: "demoUser", date: daysAgoIso(3), workoutName: "Upper Body Push", exercises: "Bench Press, Shoulder Press, Dips", durationMinutes: 50, caloriesBurned: 375, notes: "New bench rep PR" },
      { _id: "w-4", userId: "demoUser", date: daysAgoIso(2), workoutName: "Mobility & Core", exercises: "Sun Salutation, Bird-Dog, Deadbugs", durationMinutes: 25, caloriesBurned: 130, notes: "Felt refreshed afterward" },
      { _id: "w-5", userId: "demoUser", date: daysAgoIso(1), workoutName: "HIIT Circuit", exercises: "Jump Rope, Kettlebell Swings, Burpees", durationMinutes: 38, caloriesBurned: 410, notes: "High sweat session" },
      { _id: "w-6", userId: "demoUser", date: daysAgoIso(0), workoutName: "Morning Cardio & Core", exercises: "Running, Mountain Climbers, Planks", durationMinutes: 42, caloriesBurned: 380, notes: "Consistent morning energy" },
    ],
    goals: [
      { _id: "goal-1", userId: "demoUser", title: "Run 5K Under 24 Minutes", description: "Build aerobic speed through weekly interval sprints.", target: 24, unit: "minutes", category: "Endurance", deadline: "2027-02-01" },
      { _id: "goal-2", userId: "demoUser", title: "Bench Press Body Weight", description: "Progressive chest & triceps strength block four days a week.", target: 75, unit: "kg", category: "Muscle Gain", deadline: "2027-03-01" },
      { _id: "goal-3", userId: "demoUser", title: "Daily Step Consistency", description: "Hit 10,000 steps per day paired with balanced protein meals.", target: 10000, unit: "steps", category: "Habit Formation", deadline: "2027-01-31" },
    ],
  };
}

function readLocalFallback() {
  try {
    const raw = localStorage.getItem(LOCAL_STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage parse failure
  }
  const initial = getInitialFallbackStore();
  localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(initial));
  return initial;
}

function writeLocalFallback(data) {
  localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(data));
}

const http = axios.create({
  baseURL: API_BASE,
  timeout: 4500,
});

async function withFallback(remoteCall, fallbackCall) {
  try {
    const res = await remoteCall();
    return res.data;
  } catch (err) {
    // Only fall back on network/cold-start failures unless caller handles validation.
    if (err?.response && err.response.status >= 400 && err.response.status < 500) {
      throw err;
    }
    return fallbackCall();
  }
}

export const fitlogiApi = {
  getExercises: (userId) => {
    if (!userId) return Promise.resolve([]);
    return withFallback(
      () => http.get(`/api/exercises/user/${encodeURIComponent(userId)}`),
      () => readLocalFallback().exercises.filter((e) => e.userId === userId)
    );
  },

  createExercise: (payload) =>
    withFallback(
      () => http.post("/api/exercises", payload),
      () => {
        const db = readLocalFallback();
        const item = { _id: makeId("ex"), ...payload };
        db.exercises.unshift(item);
        writeLocalFallback(db);
        return item;
      }
    ),

  updateExercise: (id, payload) =>
    withFallback(
      () => http.put(`/api/exercises/${encodeURIComponent(id)}`, payload),
      () => {
        const db = readLocalFallback();
        const idx = db.exercises.findIndex((e) => e._id === id);
        if (idx !== -1) db.exercises[idx] = { ...db.exercises[idx], ...payload };
        writeLocalFallback(db);
        return db.exercises[idx];
      }
    ),

  deleteExercise: (id) =>
    withFallback(
      () => http.delete(`/api/exercises/${encodeURIComponent(id)}`),
      () => {
        const db = readLocalFallback();
        db.exercises = db.exercises.filter((e) => e._id !== id);
        writeLocalFallback(db);
        return { message: "Exercise deleted" };
      }
    ),

  getWorkoutPlans: () =>
    withFallback(
      () => http.get("/api/workout-plans"),
      () => readLocalFallback().plans
    ),

  deleteWorkoutPlan: (id) =>
    withFallback(
      () => http.delete(`/api/workout-plans/${encodeURIComponent(id)}`),
      () => {
        const db = readLocalFallback();
        db.plans = db.plans.filter((p) => p._id !== id);
        writeLocalFallback(db);
        return { message: "Workout plan deleted" };
      }
    ),

  getCalorieFoods: () =>
    withFallback(
      () => http.get("/api/foods"),
      () => SEED_CALORIE_FOODS
    ),

  getDietPlanItems: (goalSlug) =>
    withFallback(
      () => http.get(`/api/foods/${encodeURIComponent(goalSlug)}`),
      () => {
        const key = GOAL_KEY_MAP[String(goalSlug).toLowerCase().replace(/[^a-z0-9]/gi, "")];
        return key ? SEED_DIET_FOODS.filter((item) => item.goal === key) : [];
      }
    ),

  getProgress: (userId) => {
    if (!userId) return Promise.resolve({ workouts: [] });
    return withFallback(
      () => http.get(`/api/progress/progress/${encodeURIComponent(userId)}`),
      () => ({ workouts: readLocalFallback().workouts.filter((w) => w.userId === userId) })
    );
  },

  logWorkout: (payload) =>
    withFallback(
      () => http.post("/api/progress/log", payload),
      () => {
        const db = readLocalFallback();
        const item = { _id: makeId("w"), ...payload };
        db.workouts.unshift(item);
        writeLocalFallback(db);
        return { message: "Workout logged successfully", progress: item };
      }
    ),

  deleteWorkoutLog: (workoutId) =>
    withFallback(
      () => http.delete(`/api/progress/log/${encodeURIComponent(workoutId)}`),
      () => {
        const db = readLocalFallback();
        db.workouts = db.workouts.filter((w) => w._id !== workoutId);
        writeLocalFallback(db);
        return { message: "Workout deleted" };
      }
    ),

  getGoals: (userId) => {
    if (!userId) return Promise.resolve([]);
    return withFallback(
      async () => {
        const res = await http.get("/api/goals", { params: { userId } });
        const list = Array.isArray(res.data) ? res.data : [];
        return { data: list.filter((g) => (g.userId || "demoUser") === userId) };
      },
      () => readLocalFallback().goals.filter((g) => (g.userId || "demoUser") === userId)
    );
  },

  createGoal: (payload) =>
    withFallback(
      () => http.post("/api/goals", payload),
      () => {
        const db = readLocalFallback();
        const goal = { _id: makeId("goal"), userId: payload.userId || "demoUser", ...payload };
        db.goals.unshift(goal);
        writeLocalFallback(db);
        return goal;
      }
    ),

  deleteGoal: (id) =>
    withFallback(
      () => http.delete(`/api/goals/${encodeURIComponent(id)}`),
      () => {
        const db = readLocalFallback();
        db.goals = db.goals.filter((g) => g._id !== id);
        writeLocalFallback(db);
        return { message: "Goal deleted" };
      }
    ),

  login: async ({ email, password }) => {
    try {
      const res = await http.post("/api/auth/login", { email, password });
      return res.data;
    } catch (err) {
      if (err?.response?.status === 401) throw err;
      if (email.toLowerCase() === "demo@fitlogi.app" && password === "fitlogi123") {
        return {
          token: "demo-offline-token",
          user: { id: "demoUser", name: "Uma Shankar", email: "demo@fitlogi.app" },
        };
      }
      throw err;
    }
  },

  register: async ({ name, email, password }) => {
    try {
      const res = await http.post("/api/auth/register", { name, email, password });
      return res.data;
    } catch (err) {
      if (err?.response?.status === 400) throw err;
      return {
        token: "local-demo-token",
        user: { id: makeId("user"), name, email },
      };
    }
  },
};
