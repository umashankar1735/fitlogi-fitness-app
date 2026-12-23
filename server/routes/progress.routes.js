const express = require("express");
const router = express.Router();
const progressController = require("../controllers/progress.controller");

router.post("/log", progressController.logWorkout);
router.post("/", progressController.addProgress);
router.get("/progress/:userId", progressController.getDashboardProgress);
router.delete("/log/:id", progressController.deleteProgress);

router.get("/:userId/filter", progressController.filterByDateRange);
router.get("/:userId/weekly-summary", progressController.getWeeklySummary);
router.get("/:userId", progressController.getUserProgress);
router.put("/:id", progressController.updateProgress);
router.delete("/:id", progressController.deleteProgress);

module.exports = router;
