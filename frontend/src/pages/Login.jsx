import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    LogIn,
    Mail,
    Lock,
    UserRound,
    ShieldCheck
} from "lucide-react";
import API from "../services/api";

function Login() {
    const navigate = useNavigate();

    const [loginMode, setLoginMode] = useState("fan");

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await API.post("/auth/login", formData);

            const loggedInUser = response.data.user;

            // Verify the selected login type against the database role
            if (loggedInUser?.role !== loginMode) {
                setError(
                    loginMode === "admin"
                        ? "This account does not have Admin privileges."
                        : "This is an Admin account. Please select Admin Login."
                );
                return;
            }

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(loggedInUser));

            window.dispatchEvent(new Event("authChanged"));

            navigate("/");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login failed. Please check your email and password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                <div className="auth-icon">
                    <LogIn size={28} />
                </div>

                <h1>Welcome Back!</h1>
                <p>Choose your account type to continue.</p>

                <div className="auth-role-switch">
                    <button
                        type="button"
                        className={`auth-role-option ${loginMode === "fan" ? "active" : ""}`}
                        onClick={() => {
                            setLoginMode("fan");
                            setError("");
                        }}
                    >
                        <UserRound size={19} />
                        <span>Fan Login</span>
                    </button>

                    <button
                        type="button"
                        className={`auth-role-option ${loginMode === "admin" ? "active" : ""}`}
                        onClick={() => {
                            setLoginMode("admin");
                            setError("");
                        }}
                    >
                        <ShieldCheck size={19} />
                        <span>Admin Login</span>
                    </button>
                </div>

                <p className="auth-mode-description">
                    {loginMode === "admin"
                        ? "Sign in with your authorised Admin account."
                        : "Sign in to enjoy your cricket experience."}
                </p>

                {error && (
                    <div className="auth-error">{error}</div>
                )}

                <form onSubmit={handleSubmit}>

                    <label>Email Address</label>

                    <div className="auth-input">
                        <Mail size={18} />
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <label>Password</label>

                    <div className="auth-input">
                        <Lock size={18} />
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading
                            ? "Logging in..."
                            : loginMode === "admin"
                                ? "Login as Admin"
                                : "Login as Fan"}
                    </button>

                </form>

                {loginMode === "fan" && (
                    <div className="auth-footer">
                        Don't have an account?{" "}
                        <Link to="/signup">Sign Up</Link>
                    </div>
                )}

            </div>
        </div>
    );
}

export default Login;
