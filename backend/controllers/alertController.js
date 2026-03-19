const Alert = require("../models/Alert");
const User = require("../models/User");
const cancelAlert = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.alertId);

    if (!alert) {
      return res.status(404).json({ message: "Alert not found" });
    }

    // Only the alert owner can cancel
    if (alert.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (alert.status !== "pending") {
      return res.status(400).json({
        message: `Alert cannot be cancelled. Current status: ${alert.status}`,
      });
    }

    alert.status = "cancelled";
    alert.cancelledAt = new Date();
    await alert.save();

    // Notify when Socket.io that alert was cancelled
    const io = req.app.get("io");
    if (io) {
      io.to(`user_${req.user._id}`).emit("alert_cancelled", {
        alertId: alert._id,
        message: "✅ Alert cancelled. Stay safe!",
      });
    }

    res.json({ message: "Alert cancelled successfully", alert });
  } catch (error) {
    console.error("Cancel alert error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

const getMyAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const getAdminAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({
      adminId: req.user._id,
      status: "sent",
    })
      .populate("userId", "name email phone")
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


const resolveAlert = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.alertId);

    if (!alert) {
      return res.status(404).json({ message: "Alert not found" });
    }

    // Only the alert's assigned admin can resolve
    if (alert.adminId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    alert.status = "sent"; 
    alert.resolvedAt = new Date();
    alert.resolvedBy = req.user._id;
    await alert.save();

    res.json({ message: "Alert resolved", alert });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


const getAnalytics = async (req, res) => {
  try {
    const adminId = req.user._id;

    const total = await Alert.countDocuments({ adminId });
    const sent = await Alert.countDocuments({ adminId, status: "sent" });
    const cancelled = await Alert.countDocuments({
      adminId,
      status: "cancelled",
    });
    const freeFalls = await Alert.countDocuments({
      adminId,
      type: "free_fall",
    });
    const possibleFalls = await Alert.countDocuments({
      adminId,
      type: "possible_fall",
    });

    
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyAlerts = await Alert.aggregate([
      {
        $match: {
          adminId: adminId,
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

   
    const users = await User.find({ adminId, role: "user" }).select(
      "name email phone isActive createdAt"
    );

    res.json({
      total,
      sent,
      cancelled,
      freeFalls,
      possibleFalls,
      dailyAlerts,
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    console.error("Analytics error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};
const clearAllData = async (req, res) => {
  try {
    const adminId = req.user._id;
    await Alert.deleteMany({ adminId });
    const users = await User.find({ adminId, role: "user" });
    const userIds = users.map(u => u._id);
    await SensorData.deleteMany({ userId: { $in: userIds } });
    res.json({ message: "All data cleared successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { cancelAlert, getMyAlerts, getAdminAlerts, resolveAlert, getAnalytics, clearAllData };
