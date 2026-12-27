
const generateCommentary = async (ball) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error("Gemini API key is missing");
        }

        const totalRuns = ball.runs + ball.extras;

        const prompt = `
You are a professional cricket commentator for Krikbuzz Live.

Generate ONE short cricket commentary sentence using ONLY these facts:

Innings: ${ball.innings}
Over: ${ball.over}
Ball: ${ball.ball}
Batter runs: ${ball.runs}
Extras: ${ball.extras}
Total runs: ${totalRuns}
Wicket: ${ball.wicket}

STRICT RULES:
- Never invent player names.
- Never invent batting or bowling statistics.
- Never claim a boundary, six, catch, edge, or run-out.
- Never invent how the runs were scored.
- If wicket is true, clearly announce that a wicket has fallen.
- If wicket is false, do not mention a wicket.
- Mention only facts supported by the provided data.
- Keep the sentence short, natural and exciting.
- Return only one commentary sentence.
`;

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
                            parts: [{ text: prompt }]
                        }
                    ],
                    generationConfig: {
                        temperature: 0.2,
                        maxOutputTokens: 80
                    }
                })
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Commentary API Error:", errorText);
            throw new Error("AI commentary generation failed");
        }

        const data = await response.json();

        const commentary =
            data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!commentary || !commentary.trim()) {
            throw new Error("Empty AI commentary response");
        }

        return commentary.trim();

    } catch (error) {
        console.error("COMMENTARY ERROR:", error.message);

        return ball.wicket
            ? "A wicket has fallen!"
            : `${ball.runs + ball.extras} runs scored from this delivery.`;
    }
};

module.exports = { generateCommentary };

