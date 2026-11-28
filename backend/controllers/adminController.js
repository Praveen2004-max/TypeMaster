
import mongoose from "mongoose";
import User from "../models/User.js";
import createNotification from "../utils/createNotification.js";

// ========================================
// GET ADMIN DASHBOARD STATISTICS
// ========================================
export const getAdminStats = async (req, res) => {
  try {
    const today = new Date();

    // Last 7 days, including today
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      totalAdmins,
      newUsers,
      recentUsers,
      weeklyUsers,
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),

      User.countDocuments({
        role: "user",
        isActive: true,
      }),

      User.countDocuments({
        role: "user",
        isActive: false,
      }),

      User.countDocuments({ role: "admin" }),

      User.countDocuments({
        role: "user",
        createdAt: { $gte: sevenDaysAgo },
      }),

      User.find({ role: "user" })
        .select("fullName email profileImage createdAt isActive")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      User.aggregate([
        {
          $match: {
            role: "user",
            createdAt: { $gte: sevenDaysAgo },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
              },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    // Prepare all 7 days, including days with zero registrations
    const weeklyActivity = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(sevenDaysAgo);
      date.setDate(sevenDaysAgo.getDate() + i);

      const dateKey = date.toISOString().slice(0, 10);

      const found = weeklyUsers.find(
        (item) => item._id === dateKey
      );

      weeklyActivity.push({
        day: date.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        date: dateKey,
        value: found ? found.count : 0,
      });
    }

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        totalAdmins,
        newUsers,
      },
      weeklyActivity,
      recentUsers,
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admin dashboard statistics",
    });
  }
};

// ========================================
// GET ALL USERS
// ========================================
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "user" })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    console.error("Get Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch users",
    });
  }
};

// ========================================
// ACTIVATE / DEACTIVATE USER
// ========================================
export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Valid account status is required",
      });
    }

    const user = await User.findOne({
      _id: id,
      role: "user",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Avoid duplicate notifications when status is unchanged
    const statusChanged = user.isActive !== isActive;

    if (!statusChanged) {
      return res.status(200).json({
        success: true,
        message: isActive
          ? "User is already active"
          : "User is already deactivated",
        user,
      });
    }

    user.isActive = isActive;
    await user.save();

    // Send normal in-app notification
    await createNotification({
      recipient: user._id,
      title: isActive
        ? "Account Activated"
        : "Account Deactivated",
      message: isActive
        ? "Your TypeMaster account has been activated. You can now access your account."
        : "Your TypeMaster account has been deactivated by the administrator. Please contact support if you need assistance.",
      type: "account",
      link: "/profile",
    });

    return res.status(200).json({
      success: true,
      message: isActive
        ? "User activated successfully"
        : "User deactivated successfully",
      user,
    });
  } catch (error) {
    console.error("Update User Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update user status",
    });
  }
};

// ========================================
// DELETE USER
// ========================================
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findOneAndDelete({
      _id: id,
      role: "user",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete User Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete user",
    });
  }
};
