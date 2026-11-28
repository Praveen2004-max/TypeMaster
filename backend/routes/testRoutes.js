
import express from "express";

import {
  saveTest,
  getMyTests,
  getAllTests,
  deleteTest,
  deleteMyTest,
  getLeaderboard,
} from "../controllers/testController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// User routes
router.post("/", protect, saveTest);
router.get("/my-tests", protect, getMyTests);

// Admin routes
router.get("/admin/all", protect, adminOnly, getAllTests);
router.delete("/admin/:id", protect, adminOnly, deleteTest);

router.delete("/my-tests/:id", protect, deleteMyTest);

// Public leaderboard
router.get("/leaderboard", getLeaderboard);

export default router;
