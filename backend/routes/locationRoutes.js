const express = require("express");
const router = express.Router();
const { protect, adminOnly } = require("../middleware/authMiddleware");
const {
  updateLocation,
  getAllUsersLatestLocation,
  getUserLocationHistory,
} = require("../controllers/locationController");

// User: update their own location (called every 30s by app)
router.post("/update", protect, updateLocation);

// Admin: get latest location of all their users
router.get("/all-users", protect, adminOnly, getAllUsersLatestLocation);

// Admin: get location history of a specific user
router.get("/history/:userId", protect, adminOnly, getUserLocationHistory);

module.exports = router;