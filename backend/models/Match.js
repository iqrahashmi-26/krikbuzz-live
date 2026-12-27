
const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema({
    team1: {
        type: String,
        required: true
    },
    team2: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["live", "upcoming", "completed"],
        default: "upcoming"
    },
    venue: {
        type: String,
        default: "Not announced"
    },
    score: {
        type: String,
        default: "0/0"
    },
    overs: {
        type: String,
        default: "0.0"
    },
    currentInnings: {
        type: Number,
        default: 1
    }
}, { timestamps: true });

module.exports = mongoose.model("Match", matchSchema);
