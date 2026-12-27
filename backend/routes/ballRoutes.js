
const express = require("express");
const router = express.Router();

const {
    getBalls,
    addBall
} = require("../controllers/ballController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Fans and admins can view ball-by-ball updates
router.get("/:id/balls", getBalls);

// Only logged-in admins can add deliveries
router.post("/:id/balls", protect, adminOnly, addBall);

module.exports = router;

