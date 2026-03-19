const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

app.set("io", io);

// ─── Heartbeat store ───────────────────────────────────────────────────────────
const heartbeatStore = {};
const PHONE_OFF_TIMEOUT_MS = 90000;
const STATIONARY_TIMEOUT_MS = 10 * 60 * 1000;
const stationaryStore = {};
const phoneOffAlerted = new Set();
const stationaryAlerted = new Set();

// ─── Socket.IO ────────────────────────────────────────────────────────────────
io.on("connection", (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  socket.on("join_user_room", (userId) => {
    socket.join(`user_${userId}`);
    console.log(`📱 User ${userId} joined room user_${userId}`);
  });

  socket.on("join_admin_room", (adminId) => {
    socket.join(`admin_${adminId}`);
    console.log(`🖥️  Admin ${adminId} joined room admin_${adminId}`);
  });

  // Heartbeat from user app every 30s
  socket.on("heartbeat", (payload) => {
    const { userId, adminId, userName, lat, lng, address } = payload;
    if (!userId || !adminId) return;

    const now = Date.now();
    heartbeatStore[userId] = {
      lastPing: now,
      adminId,
      userName: userName || "Unknown",
      lastLat: lat || null,
      lastLng: lng || null,
      lastAddress: address || "Address unavailable",
    };

    if (lat && lng) {
      const prev = stationaryStore[userId];
      const hasMoved =
        !prev ||
        Math.abs(prev.lat - lat) > 0.0001 ||
        Math.abs(prev.lng - lng) > 0.0001;
      if (hasMoved) {
        stationaryStore[userId] = { lat, lng, since: now };
      }
    }
  });

  socket.on("disconnect", () => {
    console.log(`🔌 Socket disconnected: ${socket.id}`);
  });
});

// ─── Heartbeat monitor ────────────────────────────────────────────────────────
const Alert = require("./models/Alert");

setInterval(async () => {
  const now = Date.now();

  for (const [userId, data] of Object.entries(heartbeatStore)) {
    const { lastPing, adminId, userName, lastLat, lastLng, lastAddress } = data;
    const timeSince = now - lastPing;

    // Phone off check
    if (timeSince > PHONE_OFF_TIMEOUT_MS && !phoneOffAlerted.has(userId)) {
      phoneOffAlerted.add(userId);
      try {
        const alert = await Alert.create({
          userId,
          adminId,
          type: "phone_off",
          status: "sent",
          sentAt: new Date(),
          location: { lat: lastLat, lng: lastLng },
          lastKnownAddress: lastAddress,
        });
        io.to(`admin_${adminId}`).emit("phone_off_alert", {
          alertId: alert._id,
          userId,
          userName,
          lastLat,
          lastLng,
          lastAddress,
          timestamp: new Date().toISOString(),
          message: `⚠️ ${userName} ka phone off ho gaya ya internet band hai`,
        });
      } catch (err) {
        console.error("Phone off alert error:", err.message);
      }
    }

    if (timeSince <= PHONE_OFF_TIMEOUT_MS && phoneOffAlerted.has(userId)) {
      phoneOffAlerted.delete(userId);
      io.to(`admin_${adminId}`).emit("user_reconnected", {
        userId,
        userName,
        message: `✅ ${userName} wapas online aa gaya`,
      });
    }

    // Stationary check
    const statData = stationaryStore[userId];
    if (
      statData &&
      now - statData.since > STATIONARY_TIMEOUT_MS &&
      !stationaryAlerted.has(userId)
    ) {
      stationaryAlerted.add(userId);
      try {
        const alert = await Alert.create({
          userId,
          adminId,
          type: "stationary_too_long",
          status: "sent",
          sentAt: new Date(),
          location: { lat: lastLat, lng: lastLng },
          lastKnownAddress: lastAddress,
        });
        io.to(`admin_${adminId}`).emit("stationary_alert", {
          alertId: alert._id,
          userId,
          userName,
          lastLat,
          lastLng,
          lastAddress,
          minutesStationary: Math.floor((now - statData.since) / 60000),
          message: `⚠️ ${userName} ${Math.floor((now - statData.since) / 60000)} minute se ek jagah hai`,
        });
      } catch (err) {
        console.error("Stationary alert error:", err.message);
      }
    }

    if (
      statData &&
      now - statData.since <= STATIONARY_TIMEOUT_MS &&
      stationaryAlerted.has(userId)
    ) {
      stationaryAlerted.delete(userId);
    }
  }
}, 30000);

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/sensor", require("./routes/sensorRoutes"));
app.use("/api/alerts", require("./routes/alertRoutes"));
app.use("/api/location", require("./routes/locationRoutes"));
app.use("/api/voice", require("./routes/voiceRoutes")); // NEW
app.use("/api/test", require("./routes/testRoutes"));

app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err.stack);
  res.status(500).json({ message: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
});