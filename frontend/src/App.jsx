import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import MatchDetails from "./pages/MatchDetails";
import Predictions from "./pages/Predictions";
import Leaderboard from "./pages/Leaderboard";
import GlobalLeaderboard from "./pages/GlobalLeaderboard";
import AdminPanel from "./pages/AdminPanel";
import "./styles/App.css";

// Protect Admin Panel route
function AdminRoute({ children }) {
    const token = localStorage.getItem("token");

    let user = null;

    try {
        user = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        user = null;
    }

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (user?.role !== "admin") {
        return <Navigate to="/" replace />;
    }

    return children;
}

function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/login" element={<Login />} />
                <Route path="/matches/:id" element={<MatchDetails />} />
                <Route path="/matches/:id/predictions" element={<Predictions />} />
                <Route path="/matches/:id/leaderboard" element={<Leaderboard />} />
                <Route path="/leaderboard" element={<GlobalLeaderboard />} />

                <Route
                    path="/matches/:id/admin"
                    element={
                        <AdminRoute>
                            <AdminPanel />
                        </AdminRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;