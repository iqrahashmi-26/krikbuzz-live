
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Bot, Send, Sparkles, LogIn } from "lucide-react";
import API from "../services/api";

function AskMatch() {
    const { id } = useParams();

    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const token = localStorage.getItem("token");

    // Automatically clear AI answer after 8 seconds
    useEffect(() => {
        if (!answer) return;

        const timer = setTimeout(() => {
            setAnswer("");
        }, 8000);

        return () => clearTimeout(timer);
    }, [answer]);

    const askQuestion = async (e) => {
        e.preventDefault();

        if (!token) {
            setError("Please log in to ask Krikbuzz AI a question.");
            return;
        }

        if (!question.trim()) return;

        setLoading(true);
        setError("");
        setAnswer("");

        try {
            const response = await API.post(
                `/matches/${id}/ask`,
                { question: question.trim() }
            );

            setAnswer(response.data.answer);
            setQuestion("");
        } catch (err) {
            if (err.response?.status === 401) {
                setError("Your session has expired. Please log in again.");
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to get an answer. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="ask-match-section">

            <div className="ask-match-heading">
                <div className="ai-icon">
                    <Bot size={27} />
                </div>

                <div>
                    <span className="section-label">AI POWERED</span>
                    <h2>Ask Krikbuzz AI</h2>
                    <p>Ask questions about this live match.</p>
                </div>
            </div>

            {!token ? (
                <div className="ai-login-prompt">
                    <p>Please log in to ask questions about this match.</p>

                    <Link to="/login" className="ai-login-btn">
                        <LogIn size={17} />
                        Login to Ask AI
                    </Link>
                </div>
            ) : (
                <>
                    <form className="ask-match-form" onSubmit={askQuestion}>
                        <input
                            type="text"
                            placeholder="Ask about the match score..."
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            maxLength={300}
                        />

                        <button
                            type="submit"
                            disabled={loading || !question.trim()}
                        >
                            <Send size={17} />
                            {loading ? "Thinking..." : "Ask AI"}
                        </button>
                    </form>

                    {loading && (
                        <p className="ai-loading">
                            <Sparkles size={16} />
                            Krikbuzz AI is thinking...
                        </p>
                    )}

                    {error && (
                        <div className="ai-error">{error}</div>
                    )}

                    {answer && (
                        <div className="ai-answer">
                            <div className="ai-answer-title">
                                <Bot size={19} />
                                <strong>Krikbuzz AI</strong>
                            </div>

                            <p>{answer}</p>
                        </div>
                    )}
                </>
            )}

        </section>
    );
}

export default AskMatch;


