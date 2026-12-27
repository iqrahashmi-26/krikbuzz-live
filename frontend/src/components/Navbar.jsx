
import { Link, useNavigate } from "react-router-dom";
import { Trophy, LogOut, User } from "lucide-react";

function Navbar() {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <nav className="navbar">

            <Link to="/" className="brand">
                <span className="brand-icon">
                    <Trophy size={23} />
                </span>

                <span>
                    KRIK<span className="brand-highlight">BUZZ</span>
                </span>

                <span className="brand-live">LIVE</span>
            </Link>

            <div className="nav-links">
                <Link to="/">Home</Link>

                <Link to="/#match-centre">
                    Match Centre
                </Link>

                <Link to="/#matches">
                    Matches
                </Link>

                <Link to="/leaderboard">
                    Leaderboard
                </Link>
            </div>

            <div className="nav-actions">
                {token ? (
                    <>
                        <span className="nav-user">
                            <User size={16} />
                            {user?.name || "Fan"}
                        </span>

                        <button
                            className="logout-btn"
                            onClick={handleLogout}
                        >
                            <LogOut size={16} />
                            Logout
                        </button>
                    </>
                ) : (
                    <Link to="/login" className="login-btn">
                        Login
                    </Link>
                )}
            </div>

        </nav>
    );
}

export default Navbar;


