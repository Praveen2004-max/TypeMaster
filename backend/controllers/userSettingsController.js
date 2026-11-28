
import UserSettings from "../models/UserSettings.js";

const defaultSettings = {
  theme: "dark",
  emailNotifications: true,
  achievementNotifications: true,
  weeklyReports: false,
  soundEffects: true,
  showProfile: true,
  showLeaderboard: true,
};

// ========================================
// GET LOGGED-IN USER SETTINGS
// ========================================

export const getUserSettings = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    let settings = await UserSettings.findOne({
      user: userId,
    });

    if (!settings) {
      settings = await UserSettings.create({
        user: userId,
        ...defaultSettings,
      });
    }

    return res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    console.error("Get User Settings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch user settings.",
    });
  }
};

// ========================================
// UPDATE LOGGED-IN USER SETTINGS
// ========================================

export const updateUserSettings = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const allowedFields = [
      "theme",
      "emailNotifications",
      "achievementNotifications",
      "weeklyReports",
      "soundEffects",
      "showProfile",
      "showLeaderboard",
    ];

    const updates = {};

    // Only allow approved settings fields
    for (const field of allowedFields) {
      if (
        Object.prototype.hasOwnProperty.call(
          req.body,
          field
        )
      ) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid settings provided.",
      });
    }

    // Validate theme
    if (
      updates.theme !== undefined &&
      !["dark", "light"].includes(updates.theme)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid theme selected.",
      });
    }

    // Validate boolean settings
    const booleanFields = allowedFields.filter(
      (field) => field !== "theme"
    );

    for (const field of booleanFields) {
      if (
        updates[field] !== undefined &&
        typeof updates[field] !== "boolean"
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be true or false.`,
        });
      }
    }

    const settings = await UserSettings.findOneAndUpdate(
      { user: userId },
      {
        $set: updates,
        $setOnInsert: {
          user: userId,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "User settings updated successfully.",
      settings,
    });
  } catch (error) {
    console.error("Update User Settings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update user settings.",
    });
  }
};
