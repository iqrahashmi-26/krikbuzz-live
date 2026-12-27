

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Trophy, Target } from "lucide-react";
import API from "../services/api";

function Predictions() {
    const { id } = useParams();

    const [innings, setInnings] = useState(1);
    const [over, setOver] = useState(0);
    const [bucket, setBucket] = useState("0-5");
    const [balls, setBalls] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);

    const getNextOver = (selectedInnings, allBalls) => {
        const inningsBalls = allBalls.filter(
            (ball) => Number(ball.innings) === Number(selectedInnings)
        );

        if (inningsBalls.length === 0) {
            return 0;
        }

        const highestOver = Math.max(
            ...inningsBalls.map((ball) => Number(ball.over))
        );

        return highestOver + 1;
    };

    useEffect(() => {
        const loadPredictionData = async () => {
            try {
                const matchResponse = await API.get("/matches");

                const selectedMatch = matchResponse.data.matches.find(
                    (match) => match._id === id
                );

                if (!selectedMatch) {
                    setMessage("Match not found.");
                    return;
                }

                const currentInnings = selectedMatch.currentInnings || 1;

                const ballResponse = await API.get(
                    `/matches/${id}/balls?since=0`
                );

                const allBalls = ballResponse.data.balls || [];

                setBalls(allBalls);
                setInnings(currentInnings);
                setOver(getNextOver(currentInnings, allBalls));

            } catch (error) {
                console.error("Prediction loading error:", error);
                setMessage("Unable to load match information.");
            } finally {
                setPageLoading(false);
            }
        };

        loadPredictionData();
    }, [id]);

    const handleInningsChange = (e) => {
        const selectedInnings = Number(e.target.value);

        setInnings(selectedInnings);
        setOver(getNextOver(selectedInnings, balls));
        setMessage("");
    };

    const handlePrediction = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!localStorage.getItem("token")) {
            setMessage("Please login before making a prediction.");
            return;
        }

        setLoading(true);

        try {
            const response = await API.post(
                `/matches/${id}/predictions`,
                {
                    innings: Number(innings),
                    over: Number(over),
                    bucket
                }
            );

            setMessage(
                response.data.message ||
                "Prediction submitted successfully!"
            );

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to submit prediction."
            );
        } finally {
            setLoading(false);
        }
    };

    if (pageLoading) {
        return (
            <div className="status-message">
                Loading prediction information...
            </div>
        );
    }

    return (
        <main className="prediction-page">
            <section className="prediction-card">

                <div className="prediction-icon">
                    <Target size={30} />
                </div>

                <span className="section-label">
                    FAN CHALLENGE
                </span>

                <h1>Predict the Over!</h1>

                <p>
                    Guess the total runs scored in an over and earn points.
                </p>

                {message && (
                    <div className="prediction-message">
                        {message}
                    </div>
                )}

                <form onSubmit={handlePrediction}>

                    <label>Innings</label>

                    <select
                        value={innings}
                        onChange={handleInningsChange}
                    >
                        <option value="1">Innings 1</option>
                        <option value="2">Innings 2</option>
                    </select>

                    <label>Next Available Over</label>

                    <input
                        type="number"
                        min="0"
                        value={over}
                        onChange={(e) => setOver(e.target.value)}
                        required
                    />

                    <label>Choose your prediction</label>

                    <div className="bucket-options">
                        {["0-5", "6-10", "11+"].map((option) => (
                            <button
                                type="button"
                                key={option}
                                className={
                                    bucket === option
                                        ? "bucket active"
                                        : "bucket"
                                }
                                onClick={() => setBucket(option)}
                            >
                                {option} runs
                            </button>
                        ))}
                    </div>

                    <button
                        className="submit-prediction"
                        type="submit"
                        disabled={loading}
                    >
                        <Trophy size={18} />

                        {loading
                            ? "Submitting..."
                            : "Submit Prediction"}
                    </button>

                </form>
            </section>
        </main>
    );
}

export default Predictions;
