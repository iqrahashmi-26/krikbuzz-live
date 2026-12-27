
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const { askMatch } = require("../services/askMatchService");

// Ask questions about a live cricket match
exports.askMatchQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        const { question } = req.body;

        // Validate question
        if (
            typeof question !== "string" ||
            !question.trim() ||
            question.trim().length > 500
        ) {
            return res.status(400).json({
                success: false,
                message: "Question must contain 1 to 500 characters"
            });
        }

        // Find match
        const match = await Match.findById(id);

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        // Get actual ball-by-ball information
        const balls = await Ball.find({
            matchId: id,
            innings: match.currentInnings
        }).sort({ seq: 1 });

        // Generate AI answer using match data
        const answer = await askMatch(
            question.trim(),
            match,
            balls
        );

        return res.status(200).json({
            success: true,
            question: question.trim(),
            answer
        });

    } catch (error) {
        console.error("ASK MATCH CONTROLLER ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to answer match question",
            error: error.message
        });
    }
};
