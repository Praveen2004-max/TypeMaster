
import express from "express";

import {
  getAllParagraphs,
  createParagraph,
  updateParagraph,
  toggleParagraphStatus,
  deleteParagraph,
  getPublishedParagraphs,
} from "../controllers/paragraphController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.get("/published", getPublishedParagraphs);

// Admin routes
router.get("/", protect, adminOnly, getAllParagraphs);
router.post("/", protect, adminOnly, createParagraph);
router.put("/:id", protect, adminOnly, updateParagraph);
router.patch("/:id/status", protect, adminOnly, toggleParagraphStatus);
router.delete("/:id", protect, adminOnly, deleteParagraph);

export default router;
