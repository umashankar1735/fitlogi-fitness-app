const express = require("express");
const router = express.Router();
const FoodItem = require("../models/FoodItem");
const { isMongoConnected } = require("../db");
const { loadStore } = require("../store/fitlogiStore");

const goalMap = {
  weightgaindietplan: "weight gain diet plan",
  weightloosedietplan: "weight loose diet plan",
  weightlossdietplan: "weight loose diet plan",
  strictdietplan: "strict-dietplan",
  nightdietplan: "night-dietplan",
  gmdietplan: "gm-dietplan",
  fitnessdietplan: "fitness-dietplan",
};

// Return nutrition macro dataset used by Calorie Tracker.
router.get("/", async (_req, res) => {
  try {
    res.json(loadStore().calorieFoods);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Return curated meals for a specific diet plan goal.
router.get("/:goal", async (req, res) => {
  try {
    const rawGoal = req.params.goal.toLowerCase().replace(/[^a-z0-9]/gi, "");
    const formattedGoal = goalMap[rawGoal];

    if (!formattedGoal) {
      return res.status(400).json({ error: "Invalid diet plan goal provided." });
    }

    const items = isMongoConnected()
      ? await FoodItem.find({ goal: formattedGoal })
      : loadStore().dietFoods.filter((f) => f.goal === formattedGoal);

    if (!items.length) {
      return res.json(loadStore().dietFoods.filter((f) => f.goal === formattedGoal));
    }

    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch diet items." });
  }
});

module.exports = router;
