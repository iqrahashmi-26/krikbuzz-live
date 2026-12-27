
const Prediction = require("../models/Prediction");
const Match = require("../models/Match");
const Ball = require("../models/Ball");

// Submit a fan prediction
exports.createPrediction = async (req, res) => {
    try {
        const { id } = req.params;
        const { innings, over, bucket } = req.body;

        const validBuckets = ["0-5", "6-10", "11+"];

        if (
            !Number.isInteger(innings) ||
            innings < 1 ||
            !Number.isInteger(over) ||
            over < 0 ||
            !validBuckets.includes(bucket)
        ) {
            return res.status(400).json({
                message: "Invalid prediction details"
            });
        }

        const match = await Match.findById(id);

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        const overStarted = await Ball.findOne({
            matchId: id,
            innings,
            over
        });

        if (overStarted) {
            return res.status(403).json({
                message: "Predictions are locked. This over has already started."
            });
        }

        const existingPrediction = await Prediction.findOne({
            matchId: id,
            userId: req.user.id,
            innings,
            over
        });

        if (existingPrediction) {
            return res.status(409).json({
                message: "You have already predicted for this over."
            });
        }

        const prediction = await Prediction.create({
            matchId: id,
            userId: req.user.id,
            innings,
            over,
            bucket
        });

        return res.status(201).json({
            success: true,
            message: "Prediction submitted successfully!",
            prediction
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "You have already predicted for this over."
            });
        }

        console.error("PREDICTION ERROR:", error);

        return res.status(500).json({
            message: "Failed to submit prediction",
            error: error.message
        });
    }
};


// Get match leaderboard
exports.getLeaderboard = async (req, res) => {
    try {
        const { id } = req.params;

        const match = await Match.findById(id);

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        const leaderboard = await Prediction.aggregate([
            {
                $match: {
                    matchId: match._id
                }
            },
            {
                $group: {
                    _id: "$userId",
                    totalPoints: { $sum: "$points" },
                    predictions: { $sum: 1 },
                    correctPredictions: {
                        $sum: {
                            $cond: [
                                { $gt: ["$points", 0] },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: "$user"
            },
            {
                $project: {
                    _id: 0,
                    userId: "$_id",
                    name: "$user.name",
                    totalPoints: 1,
                    predictions: 1,
                    correctPredictions: 1
                }
            },
            {
                $sort: {
                    totalPoints: -1,
                    correctPredictions: -1
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            count: leaderboard.length,
            leaderboard
        });

    } catch (error) {
        console.error("LEADERBOARD ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch leaderboard",
            error: error.message
        });
    }
};

// Get global leaderboard across all matches
exports.getGlobalLeaderboard = async (req, res) => {
    try {
        const leaderboard = await Prediction.aggregate([
            {
                $group: {
                    _id: "$userId",
                    totalPoints: { $sum: "$points" },
                    predictions: { $sum: 1 },
                    correctPredictions: {
                        $sum: {
                            $cond: [
                                { $gt: ["$points", 0] },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: "$user"
            },
            {
                $project: {
                    _id: 0,
                    userId: "$_id",
                    name: "$user.name",
                    totalPoints: 1,
                    predictions: 1,
                    correctPredictions: 1
                }
            },
            {
                $sort: {
                    totalPoints: -1,
                    correctPredictions: -1
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            count: leaderboard.length,
            leaderboard
        });

    } catch (error) {
        console.error("GLOBAL LEADERBOARD ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch global leaderboard",
            error: error.message
        });
    }
};