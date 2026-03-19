const SensorData = require("../models/SensorData");
const Alert = require("../models/Alert");
const User = require("../models/User");

const FREE_FALL_THRESHOLD = 0.7;
const IMPACT_THRESHOLD = 2.8;
const POSSIBLE_FALL_THRESHOLD = 2.4;

const detectFall = (acc) => {
  if (acc < FREE_FALL_THRESHOLD) return "free_fall";
  if (acc > IMPACT_THRESHOLD) return "free_fall";
  if (acc > POSSIBLE_FALL_THRESHOLD) return "possible_fall";
  return "normal";
};

const receiveSensorData = async (req, res) => {
  try {
    const { x, y, z, location, forceFall } = req.body;

    const userId = req.user._id;
    const acc = Math.sqrt(x * x + y * y + z * z);
    const detectionStatus = forceFall ? "free_fall" : detectFall(acc);

    const sensorEntry = await SensorData.create({
      userId,
      x,
      y,
      z,
      acc: parseFloat(acc.toFixed(4)),
      detectionStatus,
    });

    if (detectionStatus !== "normal") {
      const user = await User.findById(userId);
      if (!user || !user.adminId) {
        return res.status(400).json({
          message: "User has no admin assigned. Cannot create alert.",
          detectionStatus,
          acc,
        });
      }

      const existingPendingAlert = await Alert.findOne({
        userId,
        status: "pending",
      });

      if (existingPendingAlert) {
        return res.status(200).json({
          message: "Alert already pending, skipping",
          detectionStatus,
          acc: parseFloat(acc.toFixed(4)),
        });
      }

      const alert = await Alert.create({
        userId,
        adminId: user.adminId,
        sensorDataId: sensorEntry._id,
        type: detectionStatus,
        status: "pending",
        location: location || { lat: null, lng: null },
      });

      const io = req.app.get("io");
      if (io) {
        // User ko fall alert + cancel window bhejo
        io.to(`user_${userId}`).emit("fall_detected", {
          alertId: alert._id,
          type: detectionStatus,
          acc,
          message:
            detectionStatus === "free_fall"
              ? "⚠️ Free fall detected! Are you okay?"
              : "⚠️ Possible fall detected! Are you okay?",
          cancelWindowSeconds: 15,
        });

        // NEW: User ko mic activate karne ka signal bhejo (Mode 2)
        // App 5 second baad mic on karegi voice keyword ke liye
        io.to(`user_${userId}`).emit("activate_mic_for_fall", {
          alertId: alert._id,
          listenDurationSeconds: 10,
          message: "Fall detected — mic activating for voice keyword check",
        });
      }

      setTimeout(async () => {
        const freshAlert = await Alert.findById(alert._id);
        if (freshAlert && freshAlert.status === "pending") {
          freshAlert.status = "sent";
          freshAlert.sentAt = new Date();
          await freshAlert.save();

          if (io) {
            io.to(`admin_${user.adminId}`).emit("alert_received", {
              alertId: freshAlert._id,
              userId: userId,
              userName: user.name,
              type: freshAlert.type,
              location: freshAlert.location,
              sentAt: freshAlert.sentAt,
              message: `🚨 ALERT: ${user.name} may have fallen!`,
            });
          }
        }
      }, 15000);

      return res.status(201).json({
        message: "Fall detected! Alert created.",
        detectionStatus,
        acc: parseFloat(acc.toFixed(4)),
        alertId: alert._id,
        sensorDataId: sensorEntry._id,
      });
    }

    res.status(200).json({
      message: "Sensor data received",
      detectionStatus: "normal",
      acc: parseFloat(acc.toFixed(4)),
      sensorDataId: sensorEntry._id,
    });
  } catch (error) {
    console.error("Sensor error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getSensorHistory = async (req, res) => {
  try {
    const data = await SensorData.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { receiveSensorData, getSensorHistory };