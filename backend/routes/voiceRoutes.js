const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getKeywords,
  addKeyword,
  removeKeyword,
  triggerVoiceAlert,
} = require("../controllers/voiceAlertController");

// Keywords CRUD
router.get("/keywords", protect, getKeywords);
router.post("/keywords/add", protect, addKeyword);
router.post("/keywords/remove", protect, removeKeyword);

// Voice alert trigger 
router.post("/trigger", protect, triggerVoiceAlert);

module.exports = router;