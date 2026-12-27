
const express = require("express");
const router = express.Router();

const {
    askMatchQuestion
} = require("../controllers/askMatchController");

const { protect } = require("../middleware/authMiddleware");

// Ask AI a question about a match
router.post("/:id/ask", protect, askMatchQuestion);

module.exports = router;
