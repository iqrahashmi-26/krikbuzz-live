
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Trophy, Medal, Target } from "lucide-react";
import API from "../services/api";

function Leaderboard() {
    const { id } = useParams();

    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const response = await API.get(
                    `/matches/${id}/leaderboard`
                );

                setLeaderboard(response.data.leaderboard || []);
            } catch (err) {
                setError("Unable to load leaderboard.");
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();
    }, [id]);

    if (loading) {
        return <div className="leaderboard-page">Loading leaderboard...</div>;
    }

    if (error) {
        return <div className="leaderboard-page">{error}</div>;
    }

    return (
        <main className="leaderboard-page">
            <section className="leaderboard-container">

                <div className="leaderboard-heading">
                    <Trophy size={36} />
                    <span className="section-label">FAN CHAMPIONSHIP</span>
                    <h1>Leaderboard</h1>
                    <p>See who's leading the prediction game!</p>
                </div>

                {leaderboard.length === 0 ? (
                    <div className="empty-leaderboard">
                        No predictions scored yet.
                    </div>
                ) : (
                    <div className="leaderboard-list">
                        {leaderboard.map((player, index) => (
                            <div className="leaderboard-player" key={player.userId}>
                                <div className="player-rank">
                                    {index === 0 ? (
                                        <Trophy size={22} />
                                    ) : index === 1 ? (
                                        <Medal size={22} />
                                    ) : (
                                        `#${index + 1}`
                                    )}
                                </div>

                                <div className="player-info">
                                    <h3>{player.name}</h3>
                                    <span>
                                        <Target size={14} />
                                        {player.correctPredictions} correct out of {player.predictions}
                                    </span>
                                </div>

                                <div className="player-points">
                                    <strong>{player.totalPoints}</strong>
                                    <span>POINTS</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </section>
        </main>
    );
}

export default Leaderboard;
