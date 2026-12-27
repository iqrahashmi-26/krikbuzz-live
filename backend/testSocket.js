
const { io } = require("socket.io-client");

const socket = io("http://localhost:5000", {
    path: "/ws",
    query: {
        matchId: "6b2d405e580d91ac09fe006d",
        since: "0"
    },
    transports: ["websocket"]
});

socket.on("connect", () => {
    console.log("Connected successfully!");
    console.log("Socket ID:", socket.id);
});

socket.on("ball", (data) => {
    console.log("Ball received:", data);
});

socket.on("connect_error", (error) => {
    console.log("Connection error:", error.message);
});

socket.on("disconnect", (reason) => {
    console.log("Disconnected:", reason);
});
