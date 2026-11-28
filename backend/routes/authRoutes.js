
import express from "express";

import {
  registerUser,
  loginUser,
  getMyProfile,
  updateMyProfile,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerificationEmail,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ========================================
// PUBLIC AUTH ROUTES
// ========================================

router.post("/register", registerUser);

router.post("/login", loginUser);

// ========================================
// EMAIL VERIFICATION ROUTES
// ========================================

router.post("/verify-email", verifyEmail);

router.post("/resend-verification", resendVerificationEmail);

// ========================================
// PROTECTED PROFILE ROUTES
// ========================================

router.get("/profile", protect, getMyProfile);

router.put("/profile", protect, updateMyProfile);

// ========================================
// PASSWORD RECOVERY ROUTES
// ========================================

router.post("/forgot-password", forgotPassword);

router.post("/reset-password/:token", resetPassword);

export default router;
