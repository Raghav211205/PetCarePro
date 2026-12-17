const User = require("../models/User");
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    let user = await User.findOne({ email });

    if (user && user.isVerified) {
      return res.status(400).json({ message: "User with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = Date.now() + 15 * 60 * 1000; // 15 minutes

    if (user) {
      // Update existing unverified user
      user.name = name;
      user.password = hashedPassword;
      user.verificationOtp = otp;
      user.verificationOtpExpires = otpExpires;
      await user.save();
    } else {
      // Create new user
      user = await User.create({
        name,
        email,
        password: hashedPassword,
        verificationOtp: otp,
        verificationOtpExpires: otpExpires,
      });
    }

    // Send OTP email
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER || "ingolerp05@gmail.com",
        pass: process.env.EMAIL_PASS || "ulffhwrjliokbiea"
      },
    });

    await transporter.sendMail({
      to: user.email,
      from: process.env.EMAIL_USER || "ingolerp05@gmail.com",
      subject: "Verify Your Email for PetCare-Pro",
      text: `Welcome to PetCare-Pro! Your verification OTP is: ${otp}\n\nIt will expire in 15 minutes.\n`,
    });

    res.json({ message: "OTP sent to your email. Please verify to complete registration." });
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: "Server error during registration", error: error.message });
  }
};

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 5 * 60 * 1000;

async function handleFailedPassword(account, res) {
  account.failedLoginAttempts = (account.failedLoginAttempts || 0) + 1;
  if (account.failedLoginAttempts >= MAX_LOGIN_ATTEMPTS) {
    account.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
    await account.save();
    return res.status(429).json({
      message: "Too many wrong password attempts. Please try again after 5 minutes.",
      lockUntil: account.lockUntil,
      remainingSeconds: Math.ceil(LOCK_DURATION_MS / 1000),
    });
  }
  await account.save();
  const remainingAttempts = MAX_LOGIN_ATTEMPTS - account.failedLoginAttempts;
  return res.status(400).json({
    message: `Wrong password. ${remainingAttempts} attempt${remainingAttempts === 1 ? "" : "s"} remaining.`,
    remainingAttempts,
  });
}

function checkLockout(account, res) {
  if (account.lockUntil && account.lockUntil > Date.now()) {
    const remainingSeconds = Math.ceil((account.lockUntil - Date.now()) / 1000);
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    return res.status(429).json({
      message: `Too many wrong password attempts. Try again in ${mins}m ${secs}s.`,
      lockUntil: account.lockUntil,
      remainingSeconds,
    });
  }
  return null;
}

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) return res.status(400).json({ message: "User not found" });

    if (!user.isVerified) {
      return res.status(401).json({ message: "Please verify your email to login." });
    }

    const lockedResponse = checkLockout(user, res);
    if (lockedResponse) return lockedResponse;

    if (user.lockUntil && user.lockUntil <= Date.now()) {
      user.failedLoginAttempts = 0;
      user.lockUntil = null;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) return await handleFailedPassword(user, res);

    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign({ id: user._id }, "secretkey");

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error("Error logging in user:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });

    if (!admin) return res.status(400).json({ message: "Admin not found" });

    const lockedResponse = checkLockout(admin, res);
    if (lockedResponse) return lockedResponse;

    if (admin.lockUntil && admin.lockUntil <= Date.now()) {
      admin.failedLoginAttempts = 0;
      admin.lockUntil = null;
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) return await handleFailedPassword(admin, res);

    admin.failedLoginAttempts = 0;
    admin.lockUntil = null;
    await admin.save();

    const token = jwt.sign({ id: admin._id, isAdmin: true }, "secretkey");

    res.json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email
      }
    });
  } catch (error) {
    console.error("Error logging in admin:", error);
    res.status(500).json({ message: "Server error during admin login" });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Server error fetching users" });
  }
};

const getAdminUser = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select("-password");
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }
    res.json(admin);
  } catch (error) {
    console.error("Error fetching admin user:", error);
    res.status(500).json({ message: "Server error fetching admin user" });
  }
}

const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ msg: "User removed" });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Server error deleting user" });
  }
}

const registerAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await Admin.create({
      name,
      email,
      password: hashedPassword,
    });

    res.json(admin);
  } catch (error) {
    console.error("Error registering admin:", error);
    res.status(500).json({ message: "Server error during admin registration", error: error.message });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      // Return 200 even if not found to prevent email enumeration
      return res.status(200).json({ message: "If an account with that email exists, a password reset link has been sent." });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Save to user (Requires adding these fields to your User.js model)
    user.resetPasswordToken = otp;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 mins
    await user.save();

    // Configure Nodemailer transporter
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER || "ingolerp05@gmail.com",
        pass: process.env.EMAIL_PASS || "ulffhwrjliokbiea"
      },
    });


    await transporter.sendMail({
      to: user.email,
      from: process.env.EMAIL_USER || "ingolerp05@gmail.com",
      subject: "VetCare-Pro Password Reset",
      text: `You requested a password reset.\n\nYour OTP is: ${otp}\n\nIt will expire in 15 minutes.\nIf you did not request this, please ignore this email and your password will remain unchanged.\n`,
    });

    res.status(200).json({ message: "If an account with that email exists, an OTP has been sent." });
  } catch (error) {
    console.error("Error in forgot password:", error);
    res.status(500).json({ message: "Server error during password reset request" });
  }
};

const resetPasswordWithOtp = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({
      email,
      resetPasswordToken: otp,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired OTP." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Password has been successfully reset." });
  } catch (error) {
    console.error("Error in reset password:", error);
    res.status(500).json({ message: "Server error during password reset." });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({
      email,
      verificationOtp: otp,
      verificationOtpExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired OTP." });
    }

    user.isVerified = true;
    user.verificationOtp = undefined;
    user.verificationOtpExpires = undefined;
    await user.save();

    const token = jwt.sign({ id: user._id }, "secretkey");

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    console.error("Error in OTP verification:", error);
    res.status(500).json({ message: "Server error during OTP verification." });
  }
};

module.exports = {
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
};

