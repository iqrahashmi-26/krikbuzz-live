
const Match = require("../models/Match");
const Ball = require("../models/Ball");


// Get all matches
exports.getMatches = async (req, res) => {
    try {
        const matches = await Match.find().sort({ createdAt: -1 });

        const updatedMatches = await Promise.all(
            matches.map(async (match) => {
                const innings = match.currentInnings || 1;

                const balls = await Ball.find({
                    matchId: match._id,
                    innings
                });

                const totalRuns = balls.reduce(
                    (sum, item) => sum + item.runs + item.extras,
                    0
                );

                const totalWickets = balls.filter(
                    item => item.wicket === true
                ).length;

                // Find the latest recorded delivery
                const latestBall = balls.reduce((latest, current) => {
                    if (
                        !latest ||
                        current.seq > latest.seq
                    ) {
                        return current;
                    }

                    return latest;
                }, null);

                let overs = "0.0";

                if (latestBall) {
                    if (latestBall.ball === 6) {
                        overs = `${latestBall.over + 1}.0`;
                    } else {
                        overs = `${latestBall.over}.${latestBall.ball}`;
                    }
                }

                match.score = `${totalRuns}/${totalWickets}`;
                match.overs = overs;

                await match.save();

                return match;
            })
        );

        res.status(200).json({
            success: true,
            count: updatedMatches.length,
            matches: updatedMatches
        });

    } catch (error) {
        console.error("GET MATCHES ERROR:", error);

        res.status(500).json({
            message: "Failed to fetch matches",
            error: error.message
        });
    }
};

// Create a new match
exports.createMatch = async (req, res) => {
    try {
        console.log("POST request received:", req.body);

        const { team1, team2, venue } = req.body;

        if (!team1 || !team2) {
            return res.status(400).json({
                message: "Both teams are required"
            });
        }

        const match = await Match.create({
            team1,
            team2,
            venue,
            status: "live"
        });

        console.log("Match created:", match);

        res.status(201).json({
            success: true,
            match
        });

    } catch (error) {
        console.error("CREATE MATCH ERROR:", error);

        res.status(500).json({
            message: "Failed to create match",
            error: error.message
        });
    }
};
