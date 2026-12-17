const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const {
  registerUser,
  loginUser,
  loginAdmin,
  getUsers,
  getAdminUser,
  deleteUser,
  registerAdmin,
  forgotPassword,
  resetPasswordWithOtp,
  verifyOtp,
} = require("../controllers/authController");

// Register
router.post("/register", registerUser);

// Verify OTP
router.post("/verify-otp", verifyOtp);

// Admin Register
router.post("/admin/register", registerAdmin);

// Login
router.post("/login", loginUser);

// Forgot Password
router.post("/forgot-password", forgotPassword);

// Reset Password with OTP
router.post("/reset-password", resetPasswordWithOtp);

// Admin Login
router.post("/admin/login", loginAdmin);

// Get all users
router.get("/users", auth, getUsers);

// Get admin user (currently logged-in admin)
router.get("/admin-user", auth, getAdminUser);

// Delete user
router.delete("/users/:id", auth, deleteUser);

module.exports = router;