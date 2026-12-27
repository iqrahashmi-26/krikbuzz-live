
const express = require("express");
const router = express.Router();

const {
    fetchLiveMatches
} = require("../controllers/cricketController");

router.get("/live", fetchLiveMatches);

module.exports = router;
