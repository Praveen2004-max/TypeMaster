
import mongoose from "mongoose";

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "global",
      unique: true,
    },

    siteName: {
      type: String,
      default: "TypeMaster",
      trim: true,
    },

    adminEmail: {
      type: String,
      default: "admin@typemaster.com",
      trim: true,
      lowercase: true,
    },

    emailNotifications: {
      type: Boolean,
      default: true,
    },

    newUserAlerts: {
      type: Boolean,
      default: true,
    },

    maintenanceMode: {
      type: Boolean,
      default: false,
    },

    publicRegistration: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const SiteSettings = mongoose.model(
  "SiteSettings",
  siteSettingsSchema
);

export default SiteSettings;
