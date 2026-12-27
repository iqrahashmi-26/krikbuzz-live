
const { getCurrentMatches } = require("../services/cricketApi");

exports.fetchLiveMatches = async (req, res) => {
    try {
        const matches = await getCurrentMatches();

        res.status(200).json({
            success: true,
            count: matches.length,
            matches
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
