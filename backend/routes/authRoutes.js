
const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  linkUserToAdmin,
} = require("../controllers/authController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);
router.post("/link-user", protect, adminOnly, linkUserToAdmin);

module.exports = router;