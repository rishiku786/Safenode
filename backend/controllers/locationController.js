const LocationData = require("../models/LocationData");
const User = require("../models/User");

const updateLocation = async (req, res) => {
  try {
    const { lat, lng, address, accuracy } = req.body;
    const userId = req.user._id;

    if (!lat || !lng) {
      return res.status(400).json({ message: "lat and lng are required" });
    }

    const user = await User.findById(userId);
    if (!user || !user.adminId) {
      return res.status(400).json({ message: "User has no linked admin" });
    }

    const location = await LocationData.create({
      userId,
      adminId: user.adminId,
      lat,
      lng,
      address: address || "Address unavailable",
      accuracy: accuracy || null,
      isLastKnown: false,
    });

  
    const io = req.app.get("io");
    if (io) {
      io.to(`admin_${user.adminId}`).emit("user_location_update", {
        userId: userId.toString(),
        userName: user.name,
        lat,
        lng,
        address: address || "Address unavailable",
        accuracy,
        timestamp: new Date().toISOString(),
      });
    }

    res.status(200).json({ message: "Location updated", location });
  } catch (error) {
    console.error("Update location error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

const getAllUsersLatestLocation = async (req, res) => {
  try {
    const adminId = req.user._id;

    // Get all users under this admin
    const users = await User.find({ adminId, role: "user" }).select("_id name email phone");

    // For each user, get their latest location
    const result = await Promise.all(
      users.map(async (user) => {
        const latest = await LocationData.findOne({ userId: user._id })
          .sort({ createdAt: -1 })
          .lean();
        return {
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
          },
          location: latest
            ? {
                lat: latest.lat,
                lng: latest.lng,
                address: latest.address,
                accuracy: latest.accuracy,
                timestamp: latest.createdAt,
              }
            : null,
        };
      })
    );

    res.json(result);
  } catch (error) {
    console.error("Get all locations error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

const getUserLocationHistory = async (req, res) => {
  try {
    const adminId = req.user._id;
    const { userId } = req.params;

    // Verify this user belongs to this admin
    const user = await User.findOne({ _id: userId, adminId });
    if (!user) {
      return res.status(404).json({ message: "User not found or not authorized" });
    }

    const history = await LocationData.find({ userId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json(history);
  } catch (error) {
    console.error("Location history error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  updateLocation,
  getAllUsersLatestLocation,
  getUserLocationHistory,
};