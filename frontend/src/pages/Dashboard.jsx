

import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import {
    Radio,
    RefreshCw,
    MapPin,
    Activity,
    Trophy,
    Target,
    ArrowRight
} from "lucide-react";

import API from "../services/api";

// Your existing MongoDB interactive match
const DEMO_MATCH_ID = "6b2d405e580d91ac09fe006d";

function Dashboard() {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const location = useLocation();

    const fetchMatches = async () => {
        setLoading(true);

        try {
            setError("");

            const response = await API.get("/cricket/live");
            setMatches(response.data.matches || []);

        } catch (err) {
            console.error("Failed to fetch cricket matches:", err);
            setError("Unable to load live cricket matches.");

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
    if (location.hash) {
        const sectionId = location.hash.substring(1);

        setTimeout(() => {
            document.getElementById(sectionId)?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }, 100);
    }
}, [location.pathname, location.hash]);

    useEffect(() => {
        fetchMatches();

        const interval = setInterval(() => {
            fetchMatches();
        }, 15 * 60 * 1000);

        return () => clearInterval(interval);
    }, []);

    return (
        <main className="dashboard">

            {/* HERO SECTION */}
            <section className="hero-section">
                <div className="hero-content">

                    <span className="hero-tag">
                        <Radio size={15} />
                        YOUR LIVE CRICKET CENTRE
                    </span>

                    <h1>
                        EVERY BALL.
                        <br />
                        <span>EVERY MOMENT.</span>
                    </h1>

                    <p>
                        Follow the action, predict the game and connect
                        with cricket fans in real time.
                    </p>

                    <a href="/#matches" className="hero-btn">
                        Explore Matches
                    </a>

                </div>

                <div className="hero-decoration">
                    <Activity size={100} strokeWidth={1} />
                    <span>LIVE</span>
                </div>
            </section>

            {/* INTERACTIVE MATCH CENTRE */}
            <section className="interactive-section" id="match-centre">

                <div className="interactive-card">

                    <div className="interactive-info">
                        <span className="section-label">
                            PLAY • PREDICT • COMPETE
                        </span>

                        <h2>Enter the Match Centre</h2>

                        <p>
                            Follow ball-by-ball updates, make match
                            predictions, compete on the leaderboard
                            and chat with cricket fans.
                        </p>

                        <div className="interactive-features">
                            <span>
                                <Radio size={16} />
                                Live Commentary
                            </span>

                            <span>
                                <Target size={16} />
                                Match Predictions
                            </span>

                            <span>
                                <Trophy size={16} />
                                Leaderboard
                            </span>
                        </div>

                        <div className="interactive-actions">
                            <Link
                                to={`/matches/${DEMO_MATCH_ID}`}
                                className="interactive-btn"
                            >
                                View Match
                                <ArrowRight size={17} />
                            </Link>

                            <Link
                                to={`/matches/${DEMO_MATCH_ID}/predictions`}
                                className="secondary-action"
                            >
                                Make Prediction
                            </Link>

                            <Link
                                to={`/matches/${DEMO_MATCH_ID}/leaderboard`}
                                className="secondary-action"
                            >
                                Leaderboard
                            </Link>
                        </div>
                    </div>

                    <div className="interactive-icon">
                        <Trophy size={76} strokeWidth={1.2} />
                    </div>

                </div>

            </section>

            {/* CRICKET API MATCHES */}
            <section className="matches-section" id="matches">

                <div className="section-heading">

                    <div>
                        <span className="section-label">
                            CRICKET CENTRE
                        </span>

                        <h2>Cricket Matches</h2>

                        <p>Live scores and recent match results.</p>
                    </div>

                    <button
                        className="refresh-btn"
                        onClick={fetchMatches}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        {loading ? "Loading..." : "Refresh"}
                    </button>

                </div>

                {loading ? (

                    <p className="status-message">
                        Loading matches...
                    </p>

                ) : error ? (

                    <p className="error-message">
                        {error}
                    </p>

                ) : matches.length === 0 ? (

                    <p className="status-message">
                        No matches available right now.
                    </p>

                ) : (

                    <div className="match-grid">

                        {matches.map((match) => {

                            const isLive =
                                match.matchStarted === true &&
                                match.matchEnded === false;

                            const matchStatus = match.matchEnded
                                ? "Completed"
                                : isLive
                                    ? "LIVE"
                                    : "Upcoming";

                            return (

                                <article
                                    className="match-card"
                                    key={match.id}
                                >

                                    <div className="match-card-top">

                                        <span className="match-status">
                                            {isLive && (
                                                <span className="live-dot"></span>
                                            )}

                                            {matchStatus}
                                        </span>

                                        <span className="match-type">
                                            {match.matchType?.toUpperCase() || "CRICKET"}
                                        </span>

                                    </div>

                                    <div className="teams">

                                        <h3>
                                            {match.teams?.[0] || "Team 1"}
                                        </h3>

                                        <span className="versus">VS</span>

                                        <h3>
                                            {match.teams?.[1] || "Team 2"}
                                        </h3>

                                    </div>

                                    <div className="match-score">

                                        {match.score?.map((inning, index) => (

                                            <div key={index}>
                                                <strong>
                                                    {inning.r}/{inning.w}
                                                </strong>

                                                <span>
                                                    {inning.inning} • {inning.o} Overs
                                                </span>
                                            </div>

                                        ))}

                                    </div>

                                    <div className="match-venue">
                                        <MapPin size={14} />
                                        {match.venue || "Venue not announced"}
                                    </div>

                                    <div className="match-card-footer">

                                        <span>{match.status}</span>

                                        <span>{match.date}</span>

                                    </div>

                                </article>

                            );
                        })}

                    </div>

                )}

            </section>

        </main>
    );
}

export default Dashboard;
