
import Test from "../models/Test.js";
import createNotification from "../utils/createNotification.js";
import checkAndCreateAchievements from "../utils/checkAndCreateAchievements.js";

// Save typing test


export const saveTest = async (req, res) => {
  try {
    const { mode, wpm, accuracy, cpm, duration } = req.body;

    const userId = req.user.id || req.user._id;

    if (
      typeof mode !== "string" ||
      !mode.trim() ||
      wpm === undefined ||
      accuracy === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Mode, WPM and accuracy are required",
      });
    }

    const numericWpm = Number(wpm);
    const numericAccuracy = Number(accuracy);
    const numericCpm = cpm === undefined ? 0 : Number(cpm);
    const numericDuration = duration === undefined ? 60 : Number(duration);

    if (
      !Number.isFinite(numericWpm) ||
      numericWpm < 0 ||
      numericWpm > 300 ||
      !Number.isFinite(numericAccuracy) ||
      numericAccuracy < 0 ||
      numericAccuracy > 100 ||
      !Number.isFinite(numericCpm) ||
      numericCpm < 0 ||
      !Number.isFinite(numericDuration) ||
      numericDuration < 1 ||
      numericDuration > 3600
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid typing test values",
      });
    }

    // Previous best WPM
    const previousBest = await Test.findOne({
      user: userId,
      status: "Completed",
    })
      .sort({ wpm: -1 })
      .select("wpm")
      .lean();

    const previousBestWpm = previousBest?.wpm || 0;

    // Save test
    const test = await Test.create({
      user: userId,
      mode: mode.trim(),
      wpm: numericWpm,
      accuracy: numericAccuracy,
      cpm: numericCpm,
      duration: numericDuration,
      status: "Completed",
    });

    // Test completion notification
    try {
      await createNotification({
        recipient: userId,
        title: "Typing Test Completed!",
        message: `Your ${mode} typing test is complete. You achieved ${numericWpm} WPM with ${numericAccuracy}% accuracy.`,
        type: "test",
        link: "/history",
      });
    } catch (error) {
      console.error("Test notification error:", error.message);
    }

    // Personal best notification
    const isPersonalBest = numericWpm > previousBestWpm;

    if (isPersonalBest) {
      try {
        await createNotification({
          recipient: userId,
          title: "New Personal Best! 🏆",
          message: `Congratulations! You achieved ${numericWpm} WPM. Your previous best was ${previousBestWpm} WPM.`,
          type: "achievement",
          link: "/dashboard",
        });
      } catch (error) {
        console.error("Personal best notification error:", error.message);
      }
    }

    // Check and unlock achievements
    const newAchievements =
      await checkAndCreateAchievements(userId);

    return res.status(201).json({
      success: true,
      message: "Typing test saved successfully",
      test,
      isPersonalBest,
      previousBestWpm,
      newAchievements,
    });
  } catch (error) {
    console.error("Save Test Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



// Get logged-in user's test history
export const getMyTests = async (req, res) => {
  try {
    const tests = await Test.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      tests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all tests for admin
export const getAllTests = async (req, res) => {
  try {
    const tests = await Test.find()
      .populate("user", "fullName email")
      .sort({ createdAt: -1 });

    const totalTests = await Test.countDocuments();

    const completedTests = await Test.countDocuments({
      status: "Completed",
    });

    const averageWpm = await Test.aggregate([
      {
        $group: {
          _id: null,
          average: { $avg: "$wpm" },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      totalTests,
      completedTests,
      averageWpm: Math.round(averageWpm[0]?.average || 0),
      tests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete test
export const deleteTest = async (req, res) => {
  try {
    const test = await Test.findByIdAndDelete(req.params.id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Test deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete logged-in user's own test
export const deleteMyTest = async (req, res) => {
  try {
    const { id } = req.params;

    const test = await Test.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found or you are not authorized to delete it.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Test deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET GLOBAL LEADERBOARD
export const getLeaderboard = async (req, res) => {
  try {
    const { period = "all" } = req.query;

    const now = new Date();
    let startDate = null;

    if (period === "weekly") {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
    } else if (period === "monthly") {
      startDate = new Date(now);
      startDate.setMonth(now.getMonth() - 1);
    } else if (period !== "all") {
      return res.status(400).json({
        success: false,
        message: "Invalid leaderboard period",
      });
    }

    const matchStage = startDate
      ? { createdAt: { $gte: startDate, $lte: now } }
      : {};

    const rankings = await Test.aggregate([
      { $match: matchStage },

      {
        $group: {
          _id: "$user",
          averageWpm: { $avg: "$wpm" },
          averageAccuracy: { $avg: "$accuracy" },
          totalTests: { $sum: 1 },
          highestWpm: { $max: "$wpm" },
          bestAccuracy: { $max: "$accuracy" },
        },
      },

      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },

      { $unwind: "$user" },

      {
        $match: {
          "user.isActive": true,
          "user.role": "user",
        },
      },

      {
        $project: {
          _id: 1,
          name: "$user.fullName",
          email: "$user.email",
          profileImage: "$user.profileImage",
          averageWpm: { $round: ["$averageWpm", 1] },
          averageAccuracy: { $round: ["$averageAccuracy", 1] },
          totalTests: 1,
          highestWpm: 1,
          bestAccuracy: 1,
        },
      },

      { $sort: { averageWpm: -1, averageAccuracy: -1 } },
    ]);

    const leaderboard = rankings.map((user, index) => ({
      ...user,
      rank: index + 1,
    }));

    const highestWpm = rankings.reduce(
      (highest, user) => Math.max(highest, user.highestWpm),
      0
    );

    const bestAccuracy = rankings.reduce(
      (best, user) => Math.max(best, user.bestAccuracy),
      0
    );

    return res.status(200).json({
      success: true,
      period,
      totalParticipants: leaderboard.length,
      highestWpm,
      bestAccuracy,
      leaderboard,
    });
  } catch (error) {
    console.error("Leaderboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch leaderboard",
    });
  }
};