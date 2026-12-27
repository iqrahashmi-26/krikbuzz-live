
const mongoose = require("mongoose");

const ballSchema = new mongoose.Schema({
    matchId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Match",
        required: true
    },
    seq: {
        type: Number,
        required: true
    },
    innings: {
        type: Number,
        default: 1
    },
    over: {
        type: Number,
        required: true
    },
    ball: {
        type: Number,
        required: true
    },
    runs: {
        type: Number,
        default: 0
    },
    extras: {
        type: Number,
        default: 0
    },
    wicket: {
        type: Boolean,
        default: false
    },
    commentary: {
        type: String,
        default: ""
    }
}, { timestamps: true });

ballSchema.index({ matchId: 1, innings: 1, over: 1, ball: 1 }, { unique: true });

module.exports = mongoose.model("Ball", ballSchema);
