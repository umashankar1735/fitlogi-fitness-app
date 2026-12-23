const express = require("express");
const router = express.Router();
const BmiModel = require("../models/BMI");
const { isMongoConnected } = require("../db");
const { loadStore, persistStore, makeId } = require("../store/fitlogiStore");

function computeBmiCategory(bmi) {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

router.post("/", async (req, res) => {
  try {
    const name = (req.body.name || "Member").trim();
    const height = Number(req.body.height);
    const weight = Number(req.body.weight);

    if (!height || !weight || height <= 0 || weight <= 0) {
      return res.status(400).json({ error: "Valid height and weight are required" });
    }

    const heightInMeters = height / 100;
    const bmi = Number((weight / (heightInMeters * heightInMeters)).toFixed(1));
    const category = computeBmiCategory(bmi);

    if (isMongoConnected()) {
      const saved = await BmiModel.create({ name, height, weight, bmi, category });
      return res.status(201).json(saved);
    }

    const store = loadStore();
    const saved = { _id: makeId(), name, height, weight, bmi, category, createdAt: new Date().toISOString() };
    store.bmiRecords.unshift(saved);
    persistStore();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ error: "Failed to save BMI record" });
  }
});

router.get("/", async (_req, res) => {
  try {
    if (isMongoConnected()) {
      const records = await BmiModel.find().sort({ createdAt: -1 });
      return res.json(records);
    }
    res.json(loadStore().bmiRecords);
  } catch {
    res.status(500).json({ error: "Error fetching records" });
  }
});

module.exports = router;
