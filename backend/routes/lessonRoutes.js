
import express from "express";

import {
  getAllLessons,
  createLesson,
  updateLesson,
  toggleLessonStatus,
  deleteLesson,
  getPublishedLessons,
} from "../controllers/lessonController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route: Practice page ke liye
router.get("/published", getPublishedLessons);

// Admin routes
router.get("/", protect, adminOnly, getAllLessons);
router.post("/", protect, adminOnly, createLesson);
router.put("/:id", protect, adminOnly, updateLesson);
router.patch("/:id/status", protect, adminOnly, toggleLessonStatus);
router.delete("/:id", protect, adminOnly, deleteLesson);

export default router;
