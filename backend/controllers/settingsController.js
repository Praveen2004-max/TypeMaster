
import SiteSettings from "../models/SiteSettings.js";

// ========================================
// GET GLOBAL SITE SETTINGS
// ========================================

export const getSettings = async (req, res) => {
  try {
    let settings = await SiteSettings.findOne({
      key: "global",
    });

    if (!settings) {
      settings = await SiteSettings.create({
        key: "global",
      });
    }

    return res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    console.error("Get Site Settings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch website settings.",
    });
  }
};

// ========================================
// UPDATE GLOBAL SITE SETTINGS
// ========================================

export const updateSettings = async (req, res) => {
  try {
    const {
      siteName,
      adminEmail,
      emailNotifications,
      newUserAlerts,
      maintenanceMode,
      publicRegistration,
    } = req.body;

    // Validate website name
    if (
      typeof siteName !== "string" ||
      !siteName.trim() ||
      siteName.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Website name must contain 1 to 100 characters.",
      });
    }

    // Validate admin email
    if (
      typeof adminEmail !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        adminEmail.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid admin email address.",
      });
    }

    // Validate boolean settings
    const booleanFields = {
      emailNotifications,
      newUserAlerts,
      maintenanceMode,
      publicRegistration,
    };

    for (const [field, value] of Object.entries(
      booleanFields
    )) {
      if (typeof value !== "boolean") {
        return res.status(400).json({
          success: false,
          message: `${field} must be true or false.`,
        });
      }
    }

    const settings = await SiteSettings.findOneAndUpdate(
      { key: "global" },
      {
        $set: {
          siteName: siteName.trim(),
          adminEmail: adminEmail.trim().toLowerCase(),
          emailNotifications,
          newUserAlerts,
          maintenanceMode,
          publicRegistration,
        },
        $setOnInsert: {
          key: "global",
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
      message: "Website settings saved successfully.",
      settings,
    });
  } catch (error) {
    console.error("Update Site Settings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update website settings.",
    });
  }
};
