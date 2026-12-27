
import { useEffect, useState } from "react";
import { Trophy, Medal, Users, Target, RefreshCw } from "lucide-react";
import API from "../services/api";

function GlobalLeaderboard() {
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchLeaderboard = async () => {
        setLoading(true);

        try {
            setError("");

            const response = await API.get("/matches/leaderboard");

            setLeaderboard(response.data.leaderboard || []);

        } catch (err) {
            console.error("Global leaderboard error:", err);
            setError("Unable to load global leaderboard.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    return (
        <main className="global-leaderboard-page">

            <section className="global-leaderboard-header">
                <Trophy size={42} />
                <h1>Global Leaderboard</h1>
                <p>Compete with fans and climb the rankings!</p>
            </section>

            <section className="global-leaderboard-card">

                <div className="global-leaderboard-top">
                    <h2>
                        <Users size={21} />
                        Top Fans
                    </h2>

                    <button
                        className="refresh-btn"
                        onClick={fetchLeaderboard}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        {loading ? "Loading..." : "Refresh"}
                    </button>
                </div>

                {loading ? (
                    <p className="leaderboard-message">
                        Loading leaderboard...
                    </p>
                ) : error ? (
                    <p className="leaderboard-error">{error}</p>
                ) : leaderboard.length === 0 ? (
                    <p className="leaderboard-message">
                        No predictions have been made yet.
                    </p>
                ) : (
                    <div className="global-leaderboard-list">

                        {leaderboard.map((player, index) => (
                            <div
                                className="global-player-row"
                                key={player.userId}
                            >
                                <div className="global-player-rank">
                                    {index === 0 ? (
                                        <Trophy size={23} />
                                    ) : index === 1 ? (
                                        <Medal size={23} />
                                    ) : index === 2 ? (
                                        <Medal size={23} />
                                    ) : (
                                        `#${index + 1}`
                                    )}
                                </div>

                                <div className="global-player-info">
                                    <h3>{player.name}</h3>
                                    <p>
                                        <Target size={14} />
                                        {player.correctPredictions} successful predictions
                                    </p>
                                </div>

                                <div className="global-player-points">
                                    <strong>{player.totalPoints}</strong>
                                    <span>Points</span>
                                </div>
                            </div>
                        ))}

                    </div>
                )}

            </section>

        </main>
    );
}

export default GlobalLeaderboard;
