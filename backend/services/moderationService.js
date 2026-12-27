
const moderateMessage = async (message) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error("Gemini API key is missing");
        }

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: `
You are a chat moderation system for a live cricket application.

Check this user message for:
- Hate speech
- Abusive or insulting language
- Harassment or bullying
- Threats or violent language
- Sexual or inappropriate content
- Spam

Allow normal cricket discussions, friendly banter, and respectful disagreements.

Return ONLY valid JSON in this format:
{"allowed": true}
or
{"allowed": false}

User message: ${JSON.stringify(message)}
`
                                }
                            ]
                        }
                    ],
                    generationConfig: {
                        temperature: 0,
                        responseMimeType: "application/json"
                    }
                })
            }
        );

       if (!response.ok) {
    const errorText = await response.text();

    console.error("Gemini API Error Details:", errorText);

    throw new Error(
        `Gemini API failed with status ${response.status}`
    );
}

        const data = await response.json();

        const resultText =
            data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!resultText) {
            throw new Error("Invalid moderation response");
        }

        const result = JSON.parse(resultText);

        if (typeof result.allowed !== "boolean") {
            throw new Error("Invalid moderation result");
        }

        return {
            allowed: result.allowed
        };

    } catch (error) {
        console.error("AI MODERATION ERROR:", error.message);
        throw error;
    }
};

module.exports = { moderateMessage };
