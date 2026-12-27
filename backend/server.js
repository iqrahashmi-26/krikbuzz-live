
const express = require("express");
const cors = require("cors");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

require("dotenv").config();
console.log("MONGO_URI exists:", !!process.env.MONGO_URI);
console.log("Environment:", process.env.NODE_ENV);

const connectDB = require("./config/db");
const Ball = require("./models/Ball");

const authRoutes = require("./routes/authRoutes");
const matchRoutes = require("./routes/matchRoutes");
const ballRoutes = require("./routes/ballRoutes");
const predictionRoutes = require("./routes/predictionRoutes");
const chatRoutes = require("./routes/chatRoutes");
const askMatchRoutes = require("./routes/askMatchRoutes");
const cricketRoutes = require("./routes/cricketRoutes");

const app = express();

// Create HTTP server
const server = http.createServer(app);

// Create Socket.IO server
const io = new Server(server, {
    path: "/ws",
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Make Socket.IO available inside controllers
app.set("io", io);

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/matches", ballRoutes);
app.use("/api/matches", predictionRoutes);
app.use("/api/matches", chatRoutes);
app.use("/api/matches", askMatchRoutes);
app.use("/api/cricket", cricketRoutes);

// Serve React frontend
const frontendPath = path.join(__dirname, "../frontend/dist");

app.use(express.static(frontendPath));

// Handle React frontend routes
app.use((req, res, next) => {
    if (
        req.method !== "GET" ||
        req.path.startsWith("/api/") ||
        req.path.startsWith("/ws")
    ) {
        return next();
    }

    res.sendFile(
        path.join(frontendPath, "index.html"),
        (err) => {
            if (err) next(err);
        }
    );
});

// WebSocket connection
io.on("connection", async (socket) => {
    try {
        const { matchId, since = "0" } = socket.handshake.query;

        if (!matchId) {
            socket.disconnect(true);
            return;
        }

        const lastSeq = Number(since);

        if (!Number.isInteger(lastSeq) || lastSeq < 0) {
            socket.disconnect(true);
            return;
        }

        console.log("Fan connected:", matchId);

        // Join the match room
        const room = `match:${matchId}`;
        socket.join(room);

        // Replay missed balls
        const missedBalls = await Ball.find({
            matchId,
            seq: { $gt: lastSeq }
        }).sort({ seq: 1 });

        missedBalls.forEach((ball) => {
            socket.emit("ball", {
                type: "ball",
                ...ball.toObject()
            });
        });

        console.log(
            `Replayed ${missedBalls.length} balls to connected fan`
        );

        socket.on("disconnect", () => {
            console.log("Fan disconnected:", matchId);
        });

    } catch (error) {
        console.error("WebSocket Error:", error.message);
        socket.disconnect(true);
    }
});

const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("Socket.IO running on path /ws");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();

