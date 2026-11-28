
import Notification from "../models/Notification.js";
import UserSettings from "../models/UserSettings.js";

const createNotification = async ({
  recipient,
  title,
  message,
  type = "system",
  link = "",
}) => {
  try {
    // Validate required fields
    if (!recipient || !title || !message) {
      throw new Error("Recipient, title and message are required");
    }

    // Support both ObjectId and populated User objects
    const recipientId = recipient._id || recipient;

    // Get user's notification preferences
    let userSettings = null;

    try {
      userSettings = await UserSettings.findOne({
        user: recipientId,
      }).lean();
    } catch (settingsError) {
      // Preference lookup failure should not block important notifications
      console.error(
        "Notification settings lookup failed:",
        settingsError.message
      );
    }

    // If settings explicitly disable notifications, skip creation.
    // Note: emailNotifications is currently being used as the
    // general in-app notification preference in this project.
    if (userSettings?.emailNotifications === false) {
      return null;
    }

    // Respect achievement notification preference
    if (
      type === "achievement" &&
      userSettings?.achievementNotifications === false
    ) {
      return null;
    }

    // Create notification
    const notification = await Notification.create({
      recipient: recipientId,
      title,
      message,
      type,
      link,
    });

    return notification;
  } catch (error) {
    // Notification failure should never break the main operation
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

export default createNotification;
