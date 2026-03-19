const express = require("express");
const router = express.Router();
const {
  cancelAlert,
  getMyAlerts,
  getAdminAlerts,
  resolveAlert,
  getAnalytics,
  clearAllData
} = require("../controllers/alertController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.post("/cancel/:alertId", protect, cancelAlert);
router.get("/my", protect, getMyAlerts);
router.get("/admin", protect, adminOnly, getAdminAlerts);
router.post("/resolve/:alertId", protect, adminOnly, resolveAlert);
router.get("/analytics", protect, adminOnly, getAnalytics);
router.delete("/clear-all", protect, adminOnly, clearAllData);

module.exports = router;