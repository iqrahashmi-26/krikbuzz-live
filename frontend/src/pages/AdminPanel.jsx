
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Activity, Send, ShieldCheck } from "lucide-react";
import API from "../services/api";

function AdminPanel() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [innings, setInnings] = useState(1);
    const [over, setOver] = useState("");
    const [ball, setBall] = useState("");
    const [runs, setRuns] = useState(0);
    const [extras, setExtras] = useState(0);
    const [wicket, setWicket] = useState(false);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const submitBall = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage("");
        setError("");

        try {
            const response = await API.post(`/matches/${id}/balls`, {
                innings: Number(innings),
                over: Number(over),
                ball: Number(ball),
                runs: Number(runs),
                extras: Number(extras),
                wicket
            });

            setMessage(response.data.message || "Delivery added successfully!");

            setOver("");
            setBall("");
            setRuns(0);
            setExtras(0);
            setWicket(false);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to add delivery. Please check your access."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="admin-panel-page">

            <div className="admin-panel-header">
                <span className="hero-tag">
                    <ShieldCheck size={16} />
                    ADMIN CONTROL
                </span>

                <h1>Live Scoring Panel</h1>

                <p>Manage deliveries and update the live match score.</p>
            </div>

            <section className="admin-scoring-card">

                <h2>
                    <Activity size={22} />
                    Add New Delivery
                </h2>

                <form onSubmit={submitBall}>

                    <label>Innings</label>
                    <select
                        value={innings}
                        onChange={(e) => setInnings(e.target.value)}
                    >
                        <option value={1}>First Innings</option>
                        <option value={2}>Second Innings</option>
                    </select>

                    <div className="admin-form-row">

                        <div>
                            <label>Over Number</label>
                            <input
                                type="number"
                                min="0"
                                value={over}
                                onChange={(e) => setOver(e.target.value)}
                                placeholder="Example: 0"
                                required
                            />
                        </div>

                        <div>
                            <label>Ball Number</label>
                            <input
                                type="number"
                                min="1"
                                max="6"
                                value={ball}
                                onChange={(e) => setBall(e.target.value)}
                                placeholder="1 to 6"
                                required
                            />
                        </div>

                    </div>

                    <div className="admin-form-row">

                        <div>
                            <label>Runs</label>
                            <select
                                value={runs}
                                onChange={(e) => setRuns(e.target.value)}
                            >
                                {[0, 1, 2, 3, 4, 5, 6].map((value) => (
                                    <option key={value} value={value}>
                                        {value} Runs
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label>Extras</label>
                            <input
                                type="number"
                                min="0"
                                value={extras}
                                onChange={(e) => setExtras(e.target.value)}
                            />
                        </div>

                    </div>

                    <label className="admin-wicket-option">
                        <input
                            type="checkbox"
                            checked={wicket}
                            onChange={(e) => setWicket(e.target.checked)}
                        />
                        Wicket fallen
                    </label>

                    <button
                        type="submit"
                        disabled={loading}
                        className="admin-submit-btn"
                    >
                        <Send size={17} />
                        {loading ? "Adding Delivery..." : "Add Delivery"}
                    </button>

                </form>

                {message && (
                    <div className="admin-success">{message}</div>
                )}

                {error && (
                    <div className="admin-error">{error}</div>
                )}

                <button
                    className="admin-back-btn"
                    onClick={() => navigate(`/matches/${id}`)}
                >
                    Back to Match
                </button>

            </section>
        </main>
    );
}

export default AdminPanel;
