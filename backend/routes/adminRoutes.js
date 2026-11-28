import express from "express";

import {
  getAdminStats,
  getAllUsers,
  updateUserStatus,
  deleteUser,
} from "../controllers/adminController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getSettings,
  updateSettings,
} from "../controllers/settingsController.js";

const router = express.Router();

// Dashboard statistics
router.get("/stats", protect, adminOnly, getAdminStats);

// Manage users
router.get("/users", protect, adminOnly, getAllUsers);

router.patch(
  "/users/:id/status",
  protect,
  adminOnly,
  updateUserStatus
);

router.delete(
  "/users/:id",
  protect,
  adminOnly,
  deleteUser
);

router.get("/settings", protect, adminOnly, getSettings);

router.put("/settings", protect, adminOnly, updateSettings);

export default router;