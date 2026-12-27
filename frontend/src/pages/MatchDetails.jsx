
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { io } from "socket.io-client";
import {
    Radio,
    MapPin,
    Activity,
    ShieldCheck
} from "lucide-react";

import API from "../services/api";
import LiveChat from "../components/LiveChat";
import AskMatch from "../components/AskMatch";

function MatchDetails() {
    const { id } = useParams();

    const [match, setMatch] = useState(null);
    const [balls, setBalls] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [user, setUser] = useState(() =>
        JSON.parse(localStorage.getItem("user") || "null")
    );

    // Update user information when storage changes
    useEffect(() => {
        const updateUser = () => {
            setUser(
                JSON.parse(localStorage.getItem("user") || "null")
            );
        };

        window.addEventListener("storage", updateUser);

        return () => {
            window.removeEventListener("storage", updateUser);
        };
    }, []);

    // Load match and ball details simultaneously
    useEffect(() => {
        let socket;
        let cancelled = false;

        const loadMatch = async () => {
            try {
                const [matchResponse, ballResponse] = await Promise.all([
                    API.get("/matches"),
                    API.get(`/matches/${id}/balls?since=0`)
                ]);

                if (cancelled) return;

                const selectedMatch = matchResponse.data.matches.find(
                    (item) => item._id === id
                );

                if (!selectedMatch) {
                    setError("Match not found.");
                    return;
                }

                const initialBalls = ballResponse.data.balls || [];

                setMatch(selectedMatch);
                setBalls(initialBalls);

                const lastSeq = initialBalls.length
                    ? Math.max(...initialBalls.map((ball) => ball.seq))
                    : 0;

                // Connect to live match updates
                socket = io("http://localhost:5000", {
                    path: "/ws",
                    query: {
                        matchId: id,
                        since: String(lastSeq)
                    },
                    transports: ["websocket"]
                });

                socket.on("ball", (data) => {
                    setBalls((previousBalls) => {
                        if (previousBalls.some(
                            (ball) => ball.seq === data.seq
                        )) {
                            return previousBalls;
                        }

                        return [...previousBalls, data].sort(
                            (a, b) => a.seq - b.seq
                        );
                    });

                    if (data.match) {
                        setMatch((previousMatch) => ({
                            ...previousMatch,
                            ...data.match
                        }));
                    }
                });

                socket.on("connect_error", (err) => {
                    console.error(
                        "Live connection error:",
                        err.message
                    );
                });

            } catch (err) {
                console.error(err);

                if (!cancelled) {
                    setError("Unable to load match details.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadMatch();

        return () => {
            cancelled = true;

            if (socket) {
                socket.disconnect();
            }
        };
    }, [id]);

    if (loading) {
        return (
            <div className="status-message">
                Loading match details...
            </div>
        );
    }

    if (error || !match) {
        return (
            <div className="error-message">
                {error || "Match not found."}
            </div>
        );
    }

    return (
        <main className="match-details-page">

            <div className="match-details-header">
                <span className="hero-tag">
                    <Radio size={15} /> LIVE MATCH CENTRE
                </span>

                <h1>
                    {match.team1} <span>VS</span> {match.team2}
                </h1>

                <p>
                    <MapPin size={15} />
                    {match.venue}
                </p>
            </div>

            {/* LIVE SCORECARD */}
            <section className="live-score-card">
                <span className="match-status">
                    <span className="live-dot"></span>
                    {match.status}
                </span>

                <h2>{match.team1} vs {match.team2}</h2>

                <div className="large-score">
                    {match.score}
                </div>

                <p>{match.overs} Overs</p>

                <span className="innings-label">
                    Innings {match.currentInnings}
                </span>
            </section>

          {/* PREDICTION AND LEADERBOARD */}

            <div className="match-action-buttons">

                <Link
                    to={`/matches/${id}/predictions`}
                    className="hero-btn"
                >
                    Make Your Prediction
                </Link>

                <Link
                    to={`/matches/${id}/leaderboard`}
                    className="hero-btn"
                >
                    View Leaderboard
                </Link>

            </div>

            {/* ADMIN PANEL */}
            {user?.role === "admin" && (
                <Link
                    to={`/matches/${id}/admin`}
                    className="admin-panel-link"
                >
                    <ShieldCheck size={17} />
                    Admin Scoring Panel
                </Link>
            )}

            {/* ASK AI - MOVED UP */}
            <AskMatch />

            {/* LIVE CHAT - MOVED UP */}
            <LiveChat />

            {/* BALL-BY-BALL COMMENTARY - MOVED DOWN */}
            <section className="ball-section">
                <div className="section-heading">
                    <div>
                        <span className="section-label">
                            REAL-TIME UPDATES
                        </span>

                        <h2>
                            <Activity size={22} />
                            Ball-by-Ball Commentary
                        </h2>
                    </div>
                </div>

                {balls.length === 0 ? (
                    <p className="status-message">
                        No deliveries available yet.
                    </p>
                ) : (
                    <div className="ball-list">
                        {[...balls].reverse().map((ball) => (
                            <article
                                className="ball-card"
                                key={ball.seq}
                            >
                                <div className="ball-number">
                                    {ball.over}.{ball.ball}
                                </div>

                                <div className="ball-info">
                                    <strong>
                                        {ball.wicket
                                            ? "WICKET!"
                                            : `${ball.runs + ball.extras} RUNS`}
                                    </strong>

                                    <p>
                                        {ball.commentary ||
                                            "Delivery recorded."}
                                    </p>
                                </div>

                                <span className="ball-runs">
                                    {ball.wicket
                                        ? "W"
                                        : ball.runs + ball.extras}
                                </span>
                            </article>
                        ))}
                    </div>
                )}
            </section>

        </main>
    );
}

export default MatchDetails;

