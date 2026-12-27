

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import MatchDetails from "./pages/matchDetails";
import Predictions from "./pages/Predictions";
import Leaderboard from "./pages/Leaderboard";
import GlobalLeaderboard from "./pages/GlobalLeaderboard";
import AdminPanel from "./pages/AdminPanel";
import "./styles/App.css";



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
                <Route path="/matches/:id/admin" element={<AdminPanel />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
