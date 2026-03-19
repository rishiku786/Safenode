const { io } = require("socket.io-client");

console.log("Starting admin test script...");

const socket = io("http://localhost:5000");

socket.on("connect", () => {
    console.log("✅ Connected as Admin");
    socket.emit("joinAdminRoom", "69a33ee7619859b053a3ae55");
});

socket.on("connect_error", (err) => {
    console.log("❌ Connection Error:", err.message);
});

socket.on("emergencyAlert", (data) => {
    console.log("🚨 ALERT RECEIVED:", data);
});