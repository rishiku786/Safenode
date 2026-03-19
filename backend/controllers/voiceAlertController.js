const User = require("../models/User");
const Alert = require("../models/Alert");

const getKeywords = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("voiceKeywords");
    res.json({ keywords: user.voiceKeywords || [] });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const addKeyword = async (req, res) => {
  try {
    const { keyword } = req.body;

    if (!keyword || keyword.trim().length === 0) {
      return res.status(400).json({ message: "Keyword cannot be empty" });
    }

    const cleaned = keyword.trim().toLowerCase();

    const user = await User.findById(req.user._id);

    if (user.voiceKeywords.length >= 10) {
      return res.status(400).json({ message: "Maximum 10 keywords allowed" });
    }

    if (user.voiceKeywords.includes(cleaned)) {
      return res.status(400).json({ message: "Keyword already exists" });
    }

    user.voiceKeywords.push(cleaned);
    await user.save();

    res.json({
      message: "Keyword added successfully",
      keywords: user.voiceKeywords,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const removeKeyword = async (req, res) => {
  try {
    const { keyword } = req.body;

    if (!keyword) {
      return res.status(400).json({ message: "Keyword required" });
    }

    const cleaned = keyword.trim().toLowerCase();
    const user = await User.findById(req.user._id);

    user.voiceKeywords = user.voiceKeywords.filter((k) => k !== cleaned);
    await user.save();

    res.json({
      message: "Keyword removed",
      keywords: user.voiceKeywords,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const triggerVoiceAlert = async (req, res) => {
  try {
    const { matchedKeyword, lat, lng, address, triggeredBy } = req.body;

    const userId = req.user._id;
    const user = await User.findById(userId);

    if (!user || !user.adminId) {
      return res.status(400).json({ message: "No admin linked to this user" });
    }

    const recentAlert = await Alert.findOne({
      userId,
      type: "voice_trigger",
      createdAt: { $gte: new Date(Date.now() - 30000) },
    });

    if (recentAlert) {
      return res.status(200).json({
        message: "Recent voice alert already exists, skipping duplicate",
        alertId: recentAlert._id,
      });
    }

    const alert = await Alert.create({
      userId,
      adminId: user.adminId,
      type: "voice_trigger",
      status: "pending",
      location: { lat: lat || null, lng: lng || null },
      lastKnownAddress: address || null,
      triggeredKeyword: matchedKeyword || null,
    });

    const io = req.app.get("io");

    // User ko cancel window do (15 seconds)
    if (io) {
      io.to(`user_${userId}`).emit("voice_alert_triggered", {
        alertId: alert._id,
        matchedKeyword,
        triggeredBy: triggeredBy || "manual",
        cancelWindowSeconds: 15,
        message: `Voice keyword "${matchedKeyword}" detected! Cancel if this was a mistake.`,
      });
    }

    // 15 second baad — agar cancel nahi hua toh admin ko bhejo
    setTimeout(async () => {
      const freshAlert = await Alert.findById(alert._id);
      if (freshAlert && freshAlert.status === "pending") {
        freshAlert.status = "sent";
        freshAlert.sentAt = new Date();
        await freshAlert.save();

        if (io) {
          io.to(`admin_${user.adminId}`).emit("alert_received", {
            alertId: freshAlert._id,
            userId: userId.toString(),
            userName: user.name,
            type: "voice_trigger",
            triggeredKeyword: matchedKeyword,
            location: freshAlert.location,
            lastKnownAddress: freshAlert.lastKnownAddress,
            sentAt: freshAlert.sentAt,
            triggeredBy: triggeredBy || "manual",
            message: `🎙️ VOICE ALERT: ${user.name} ne "${matchedKeyword}" keyword bola!`,
          });
        }
      }
    }, 15000);

    res.status(201).json({
      message: "Voice alert created",
      alertId: alert._id,
      cancelWindowSeconds: 15,
    });
  } catch (error) {
    console.error("Voice alert error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  getKeywords,
  addKeyword,
  removeKeyword,
  triggerVoiceAlert,
};