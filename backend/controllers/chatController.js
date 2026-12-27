
const Chat = require("../models/Chat");
const Match = require("../models/Match");
const User = require("../models/User");
const { moderateMessage } = require("../services/moderationService");

// Send a chat message
exports.sendMessage = async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;

        // Validate message
        if (
            typeof text !== "string" ||
            !text.trim() ||
            text.trim().length > 500
        ) {
            return res.status(400).json({
                message: "Message must contain 1 to 500 characters"
            });
        }

        // Check match
        const match = await Match.findById(id);

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        // Find logged-in user
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // AI moderation
        const moderation = await moderateMessage(text.trim());

        if (!moderation.allowed) {
            return res.status(422).json({
                success: false,
                message: "Your message was blocked by AI moderation."
            });
        }

        // Save approved message
        const chat = await Chat.create({
            matchId: id,
            userId: user._id,
            name: user.name,
            text: text.trim()
        });

        // Broadcast message to match room
        const io = req.app.get("io");

        if (io) {
            io.to(`match:${id}`).emit("chat", {
                type: "chat",
                chat
            });
        }

        return res.status(201).json({
            success: true,
            message: "Chat message sent successfully",
            chat
        });

    } catch (error) {
        console.error("CHAT ERROR:", error);

        return res.status(500).json({
            message: "Failed to send chat message",
            error: error.message
        });
    }
};


// Get chat messages for a match
exports.getMessages = async (req, res) => {
    try {
        const { id } = req.params;

        const match = await Match.findById(id);

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        const messages = await Chat.find({
            matchId: id
        })
            .sort({ createdAt: 1 })
            .limit(100);

        return res.status(200).json({
            success: true,
            count: messages.length,
            messages
        });

    } catch (error) {
        console.error("GET CHAT ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch chat messages",
            error: error.message
        });
    }
};
