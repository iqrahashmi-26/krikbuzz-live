const express = require("express");
const router = express.Router();

const {
    getMatches,
    createMatch
} = require("../controllers/matchController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Everyone can view matches
router.get("/", getMatches);

// Only admins can create matches
router.post("/", protect, adminOnly, createMatch);

module.exports = router;