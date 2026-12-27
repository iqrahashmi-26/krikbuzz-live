
const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");

const {
    sendMessage,
    getMessages
} = require("../controllers/chatController");

const { protect } = require("../middleware/authMiddleware");

// Limit users to 5 messages every 10 seconds
const chatLimiter = rateLimit({
    windowMs: 10 * 1000,
    max: 5,
    message: {
        success: false,
        message: "Too many messages. Please wait 10 seconds."
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.user.id
});

// Send a message (login required)
router.post(
    "/:id/chat",
    protect,
    chatLimiter,
    sendMessage
);

// Get chat messages
router.get("/:id/chat", getMessages);

module.exports = router;
