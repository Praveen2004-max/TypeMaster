
import Lesson from "../models/Lesson.js";
import User from "../models/User.js";
import createNotification from "../utils/createNotification.js";

// ========================================
// NOTIFY USERS ABOUT A PUBLISHED LESSON
// ========================================

const notifyUsersAboutLesson = async (lesson) => {
  try {
    const users = await User.find({
      role: "user",
      isActive: true,
      isEmailVerified: true,
    })
      .select("_id")
      .lean();

    if (!users.length) {
      return;
    }

    const results = await Promise.allSettled(
      users.map((user) =>
        createNotification({
          recipient: user._id,
          title: "New Typing Lesson Available! 📚",
          message: `A new lesson "${lesson.title}" has been published. Start practicing now!`,
          type: "lesson",
          link: "/lessons",
        })
      )
    );

    const failedCount = results.filter(
      (result) => result.status === "rejected"
    ).length;

    if (failedCount > 0) {
      console.error(
        `${failedCount} lesson notifications could not be created.`
      );
    }
  } catch (error) {
    console.error("Lesson Notification Error:", error.message);
  }
};

// ========================================
// ADMIN: GET ALL LESSONS
// ========================================

export const getAllLessons = async (req, res) => {
  try {
    const lessons = await Lesson.find()
      .populate("createdBy", "fullName email")
      .sort({ createdAt: -1 });

    const totalLessons = await Lesson.countDocuments();

    const published = await Lesson.countDocuments({
      status: "Published",
    });

    return res.status(200).json({
      success: true,
      totalLessons,
      published,
      drafts: totalLessons - published,
      lessons,
    });
  } catch (error) {
    console.error("Get All Lessons Error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========================================
// ADMIN: CREATE LESSON
// ========================================

export const createLesson = async (req, res) => {
  try {
    const { title, level, duration, category, text, status } = req.body;

    if (
      typeof title !== "string" ||
      typeof text !== "string" ||
      !title.trim() ||
      !text.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Lesson title and typing text are required.",
      });
    }

    const lesson = await Lesson.create({
      title: title.trim(),
      level,
      duration,
      category,
      text: text.trim(),
      status,
      createdBy: req.user.id,
    });

    // Notify users only when the lesson is published.
    if (lesson.status === "Published") {
      await notifyUsersAboutLesson(lesson);
    }

    return res.status(201).json({
      success: true,
      message: "Lesson created successfully.",
      lesson,
    });
  } catch (error) {
    console.error("Create Lesson Error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========================================
// ADMIN: UPDATE LESSON
// ========================================

export const updateLesson = async (req, res) => {
  try {
    const { title, level, duration, category, text, status } = req.body;

    const existingLesson = await Lesson.findById(req.params.id);

    if (!existingLesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found.",
      });
    }

    const updateData = {};

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Lesson title cannot be empty.",
        });
      }

      updateData.title = title.trim();
    }

    if (level !== undefined) updateData.level = level;
    if (duration !== undefined) updateData.duration = duration;
    if (category !== undefined) updateData.category = category;

    if (text !== undefined) {
      if (typeof text !== "string" || !text.trim()) {
        return res.status(400).json({
          success: false,
          message: "Lesson typing text cannot be empty.",
        });
      }

      updateData.text = text.trim();
    }

    if (status !== undefined) {
      if (!["Draft", "Published"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid lesson status.",
        });
      }

      updateData.status = status;
    }

    const lesson = await Lesson.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    // Notify only when a draft changes to published.
    if (
      existingLesson.status !== "Published" &&
      lesson.status === "Published"
    ) {
      await notifyUsersAboutLesson(lesson);
    }

    return res.status(200).json({
      success: true,
      message: "Lesson updated successfully.",
      lesson,
    });
  } catch (error) {
    console.error("Update Lesson Error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========================================
// ADMIN: PUBLISH / UNPUBLISH LESSON
// ========================================

export const toggleLessonStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Draft", "Published"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lesson status.",
      });
    }

    const existingLesson = await Lesson.findById(req.params.id);

    if (!existingLesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found.",
      });
    }

    const wasPublished = existingLesson.status === "Published";

    const lesson = await Lesson.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    );

    // Notify users only on a Draft -> Published transition.
    if (!wasPublished && lesson.status === "Published") {
      await notifyUsersAboutLesson(lesson);
    }

    return res.status(200).json({
      success: true,
      message: "Lesson status updated successfully.",
      lesson,
    });
  } catch (error) {
    console.error("Toggle Lesson Status Error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========================================
// ADMIN: DELETE LESSON
// ========================================

export const deleteLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findByIdAndDelete(req.params.id);

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lesson deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Lesson Error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========================================
// PUBLIC: GET PUBLISHED LESSONS
// ========================================

export const getPublishedLessons = async (req, res) => {
  try {
    const lessons = await Lesson.find({
      status: "Published",
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      lessons,
    });
  } catch (error) {
    console.error("Get Published Lessons Error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
