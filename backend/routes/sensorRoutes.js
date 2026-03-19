
const express = require("express");
const router = express.Router();
const { receiveSensorData, getSensorHistory } = require("../controllers/sensorController");
const { protect } = require("../middleware/authMiddleware");

router.post("/data", protect, receiveSensorData);
router.get("/history", protect, getSensorHistory);

module.exports = router;