import mongoose from "mongoose";

const userSettingsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    theme: {
      type: String,
      enum: ["dark", "light"],
      default: "dark",
    },

    emailNotifications: {
      type: Boolean,
      default: true,
    },

    achievementNotifications: {
      type: Boolean,
      default: true,
    },

    weeklyReports: {
      type: Boolean,
      default: false,
    },

    soundEffects: {
      type: Boolean,
      default: true,
    },

    showProfile: {
      type: Boolean,
      default: true,
    },

    showLeaderboard: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const UserSettings = mongoose.model("UserSettings", userSettingsSchema);

export default UserSettings;