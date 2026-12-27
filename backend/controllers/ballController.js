
const Ball = require("../models/Ball");
const Match = require("../models/Match");
const Prediction = require("../models/Prediction");

const { generateCommentary } = require("../services/commentaryService");

// Get all balls after a particular sequence number
exports.getBalls = async (req, res) => {
    try {
        const { id } = req.params;
        const since = Number(req.query.since || 0);

        if (!Number.isInteger(since) || since < 0) {
            return res.status(400).json({
                message: "Invalid sequence number"
            });
        }

        const balls = await Ball.find({
            matchId: id,
            seq: { $gt: since }
        }).sort({ seq: 1 });

        res.status(200).json({
            success: true,
            balls
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch balls",
            error: error.message
        });
    }
};


// Calculate prediction points when an over is completed
const scorePredictions = async (matchId, innings, over) => {

    const overBalls = await Ball.find({
        matchId,
        innings,
        over
    });

    const actualRuns = overBalls.reduce(
        (sum, item) => sum + item.runs + item.extras,
        0
    );

    let actualBucket;

    if (actualRuns <= 5) {
        actualBucket = "0-5";
    } else if (actualRuns <= 10) {
        actualBucket = "6-10";
    } else {
        actualBucket = "11+";
    }

    const buckets = ["0-5", "6-10", "11+"];

    const actualIndex = buckets.indexOf(actualBucket);

    const predictions = await Prediction.find({
        matchId,
        innings,
        over,
        isScored: false
    });

    for (const prediction of predictions) {

        const predictedIndex = buckets.indexOf(prediction.bucket);

        if (predictedIndex === actualIndex) {
            prediction.points = 10;
        } else if (
            Math.abs(predictedIndex - actualIndex) === 1
        ) {
            prediction.points = 3;
        } else {
            prediction.points = 0;
        }

        prediction.isScored = true;

        await prediction.save();
    }

    console.log(
        `Predictions scored for innings ${innings}, over ${over}. Actual runs: ${actualRuns}`
    );
};


// Add a new ball
exports.addBall = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            innings = 1,
            over,
            ball,
            runs = 0,
            extras = 0,
            wicket = false
        } = req.body || {};

        // Validate delivery details
        if (
            !Number.isInteger(innings) || innings < 1 ||
            !Number.isInteger(over) || over < 0 ||
            !Number.isInteger(ball) || ball < 1 || ball > 6 ||
            !Number.isInteger(runs) || runs < 0 ||
            !Number.isInteger(extras) || extras < 0 ||
            typeof wicket !== "boolean"
        ) {
            return res.status(400).json({
                message: "Invalid ball details"
            });
        }

        // Find match
        const match = await Match.findById(id);

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        // Prevent duplicate deliveries
        const duplicate = await Ball.findOne({
            matchId: id,
            innings,
            over,
            ball
        });

        if (duplicate) {
            return res.status(409).json({
                message: "This delivery already exists"
            });
        }

        // Generate next sequence number
        const lastBall = await Ball.findOne({
            matchId: id
        }).sort({ seq: -1 });

        const seq = lastBall ? lastBall.seq + 1 : 1;

        // Save new delivery first
        const newBall = await Ball.create({
            matchId: id,
            seq,
            innings,
            over,
            ball,
            runs,
            extras,
            wicket,
            commentary: ""
        });

        // Generate AI commentary safely
        try {
            newBall.commentary = await generateCommentary({
                innings,
                over,
                ball,
                runs,
                extras,
                    wicket
                });
            } catch (commentaryError) {
                console.error("AI COMMENTARY ERROR:", commentaryError.message);

                newBall.commentary = wicket
                    ? "A wicket has fallen!"
                    : `${runs + extras} runs scored from this delivery.`;
        }

        await newBall.save();

        console.log("AI Commentary:", newBall.commentary);

        // Calculate complete innings score
        const inningsBalls = await Ball.find({
            matchId: id,
            innings
        });

        const totalRuns = inningsBalls.reduce(
            (sum, item) => sum + item.runs + item.extras,
            0
        );

        const totalWickets = inningsBalls.filter(
            item => item.wicket === true
        ).length;

        
      // Calculate overs using the latest recorded delivery
        const latestBall = await Ball.findOne({
            matchId: id,
            innings
        }).sort({ seq: -1 });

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
        // Update match score
        match.score = `${totalRuns}/${totalWickets}`;
        match.overs = overs;

        await match.save();

        // Score predictions when the sixth ball is completed
        if (ball === 6) {
            await scorePredictions(id, innings, over);
        }

        // Broadcast new ball to connected fans
        const io = req.app.get("io");

        if (io) {
            io.to(`match:${id}`).emit("ball", {
                type: "ball",
                ...newBall.toObject(),
                match: {
                    score: match.score,
                    overs: match.overs
                }
            });
        }

        return res.status(201).json({
            success: true,
            message: "Ball added successfully",
            ball: newBall,
            match
        });

    } catch (error) {
        console.error("ADD BALL ERROR:", error);

        return res.status(500).json({
            message: "Failed to add ball",
            error: error.message
        });
    }
};


