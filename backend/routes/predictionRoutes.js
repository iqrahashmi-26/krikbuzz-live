


const express = require("express");
const router = express.Router();

const {
    createPrediction,
    getLeaderboard,
    getGlobalLeaderboard
} = require("../controllers/predictionController");

const { protect } = require("../middleware/authMiddleware");

// Global leaderboard
router.get("/leaderboard", getGlobalLeaderboard);

// Submit prediction
router.post("/:id/predictions", protect, createPrediction);

// Match-specific leaderboard
router.get("/:id/leaderboard", getLeaderboard);

module.exports = router;
