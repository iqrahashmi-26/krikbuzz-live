
const getCurrentMatches = async () => {
    try {
        const apiKey = process.env.CRICKET_API_KEY;

        if (!apiKey) {
            throw new Error("Cricket API key is missing.");
        }

        const url = new URL(
            "https://api.cricapi.com/v1/currentMatches"
        );

        url.searchParams.set("apikey", apiKey);
        url.searchParams.set("offset", "0");

        const response = await fetch(url);
        const result = await response.json();

        if (!response.ok || result.status !== "success") {
            throw new Error(
                result.message || "Unable to fetch cricket matches."
            );
        }

        return result.data || [];

    } catch (error) {
        console.error("Cricket API Error:", error.message);
        throw error;
    }
};

module.exports = { getCurrentMatches };
