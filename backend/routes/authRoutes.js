
import express from "express";

import {
  registerUser,
  loginUser,
  getMyProfile,
  updateMyProfile,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// PUBLIC AUTH ROUTES
router.post("/register", registerUser);
router.post("/login", loginUser);

// PROTECTED PROFILE ROUTES
router.get("/profile", protect, getMyProfile);
router.put("/profile", protect, updateMyProfile);

export default router;
