
import mongoose from "mongoose";

import Paragraph from "../models/Paragraph.js";
import User from "../models/User.js";
import createNotification from "../utils/createNotification.js";

// ========================================
// NOTIFY ACTIVE USERS
// ========================================

const notifyActiveUsers = async ({
  title,
  message,
  link = "/practice",
}) => {
  try {
    const users = await User.find({
      role: "user",
      isActive: true,
    })
      .select("_id")
      .lean();

    if (!users.length) return;

    const results = await Promise.allSettled(
      users.map((user) =>
        createNotification({
          recipient: user._id,
          title,
          message,
          type: "lesson",
          link,
        })
      )
    );

    const failed = results.filter(
      (result) => result.status === "rejected"
    );

    if (failed.length) {
      console.error(
        `${failed.length} paragraph notifications failed`
      );
    }
  } catch (error) {
    console.error(
      "Paragraph Notification Error:",
      error.message
    );
  }
};

// ========================================
// ADMIN: GET ALL PARAGRAPHS
// ========================================

export const getAllParagraphs = async (req, res) => {
  try {
    const paragraphs = await Paragraph.find()
      .populate("createdBy", "fullName email")
      .sort({ createdAt: -1 });

    const total = await Paragraph.countDocuments();

    const published = await Paragraph.countDocuments({
      status: "Published",
    });

    return res.status(200).json({
      success: true,
      total,
      published,
      drafts: total - published,
      paragraphs,
    });
  } catch (error) {
    console.error("Get All Paragraphs Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch paragraphs.",
    });
  }
};

// ========================================
// ADMIN: CREATE PARAGRAPH
// ========================================

export const createParagraph = async (req, res) => {
  try {
    const { title, level, text, status } = req.body;

    if (
      typeof title !== "string" ||
      typeof text !== "string" ||
      !title.trim() ||
      !text.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and paragraph text are required.",
      });
    }

    const paragraphStatus = status || "Draft";

    if (!["Draft", "Published"].includes(paragraphStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid paragraph status.",
      });
    }

    const paragraph = await Paragraph.create({
      title: title.trim(),
      level,
      text: text.trim(),
      status: paragraphStatus,
      createdBy: req.user.id || req.user._id,
    });

    // Notify users only when the paragraph is published.
    if (paragraph.status === "Published") {
      await notifyActiveUsers({
        title: "New Practice Paragraph Available! ✍️",
        message: `A new paragraph "${paragraph.title}" has been published. Start practicing now!`,
        link: "/practice",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Paragraph created successfully.",
      paragraph,
    });
  } catch (error) {
    console.error("Create Paragraph Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create paragraph.",
    });
  }
};

// ========================================
// ADMIN: UPDATE PARAGRAPH
// ========================================

export const updateParagraph = async (req, res) => {
  try {
    const { title, level, text, status } = req.body;
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid paragraph ID.",
      });
    }

    const paragraph = await Paragraph.findById(id);

    if (!paragraph) {
      return res.status(404).json({
        success: false,
        message: "Paragraph not found.",
      });
    }

    const wasPublished = paragraph.status === "Published";

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Paragraph title cannot be empty.",
        });
      }

      paragraph.title = title.trim();
    }

    if (text !== undefined) {
      if (typeof text !== "string" || !text.trim()) {
        return res.status(400).json({
          success: false,
          message: "Paragraph text cannot be empty.",
        });
      }

      paragraph.text = text.trim();
    }

    if (level !== undefined) {
      paragraph.level = level;
    }

    if (status !== undefined) {
      if (!["Draft", "Published"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid paragraph status.",
        });
      }

      paragraph.status = status;
    }

    await paragraph.save();

    // Notify only when changing from unpublished to published.
    if (!wasPublished && paragraph.status === "Published") {
      await notifyActiveUsers({
        title: "New Practice Paragraph Available! ✍️",
        message: `A new paragraph "${paragraph.title}" has been published. Start practicing now!`,
        link: "/practice",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Paragraph updated successfully.",
      paragraph,
    });
  } catch (error) {
    console.error("Update Paragraph Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update paragraph.",
    });
  }
};

// ========================================
// ADMIN: PUBLISH / UNPUBLISH PARAGRAPH
// ========================================

export const toggleParagraphStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid paragraph ID.",
      });
    }

    if (!["Draft", "Published"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid paragraph status.",
      });
    }

    const paragraph = await Paragraph.findById(id);

    if (!paragraph) {
      return res.status(404).json({
        success: false,
        message: "Paragraph not found.",
      });
    }

    const wasPublished = paragraph.status === "Published";

    paragraph.status = status;

    await paragraph.save();

    // Notify only when newly published.
    if (!wasPublished && status === "Published") {
      await notifyActiveUsers({
        title: "New Practice Paragraph Available! ✍️",
        message: `A new paragraph "${paragraph.title}" has been published. Start practicing now!`,
        link: "/practice",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Paragraph status updated successfully.",
      paragraph,
    });
  } catch (error) {
    console.error("Toggle Paragraph Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update paragraph status.",
    });
  }
};

// ========================================
// ADMIN: DELETE PARAGRAPH
// ========================================

export const deleteParagraph = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid paragraph ID.",
      });
    }

    const paragraph = await Paragraph.findByIdAndDelete(id);

    if (!paragraph) {
      return res.status(404).json({
        success: false,
        message: "Paragraph not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Paragraph deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Paragraph Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete paragraph.",
    });
  }
};

// ========================================
// PUBLIC: GET PUBLISHED PARAGRAPHS
// ========================================

export const getPublishedParagraphs = async (req, res) => {
  try {
    const paragraphs = await Paragraph.find({
      status: "Published",
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      paragraphs,
    });
  } catch (error) {
    console.error("Get Published Paragraphs Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch published paragraphs.",
    });
  }
};
