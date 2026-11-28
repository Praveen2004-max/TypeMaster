
import User from "../models/User.js";
import Test from "../models/Test.js";

// ========================================
// ADMIN: GET REPORTS
// ========================================

export const getAdminReports = async (req, res) => {
  try {
    const now = new Date();

    // Last 6 months including current month
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      months.push({
        key: `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`,
        month: date.toLocaleString("en-US", {
          month: "long",
        }),
        users: 0,
        tests: 0,
      });
    }

    const startDate = new Date(
      now.getFullYear(),
      now.getMonth() - 5,
      1
    );

    // ========================================
    // MONTHLY USER REGISTRATIONS
    // ========================================

    const monthlyUsers = await User.aggregate([
      {
        $match: {
          role: "user",
          createdAt: {
            $gte: startDate,
            $lte: now,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt",
            },
          },
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    // ========================================
    // MONTHLY TYPING TESTS
    // ========================================

    const monthlyTests = await Test.aggregate([
      {
        $match: {
          createdAt: {
            $gte: startDate,
            $lte: now,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt",
            },
          },
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    // ========================================
    // MONTHLY GROWTH DATA
    // ========================================

    const userMap = new Map(
      monthlyUsers.map((item) => [
        item._id,
        item.count,
      ])
    );

    const testMap = new Map(
      monthlyTests.map((item) => [
        item._id,
        item.count,
      ])
    );

    const monthlyGrowth = months.map((item) => ({
      ...item,
      users: userMap.get(item.key) || 0,
      tests: testMap.get(item.key) || 0,
    }));

    // ========================================
    // OVERALL STATISTICS
    // ========================================

    const [
      totalUsers,
      totalTests,
      performance,
    ] = await Promise.all([
      User.countDocuments({
        role: "user",
      }),

      Test.countDocuments(),

      Test.aggregate([
        {
          $group: {
            _id: null,
            averageWpm: {
              $avg: "$wpm",
            },
            averageAccuracy: {
              $avg: "$accuracy",
            },
            averageCpm: {
              $avg: "$cpm",
            },
          },
        },
      ]),
    ]);

    // ========================================
    // MONTHLY USER GROWTH RATE
    // ========================================

    const currentMonthStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const previousMonthStart = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    );

    const [
      currentMonthUsers,
      previousMonthUsers,
    ] = await Promise.all([
      User.countDocuments({
        role: "user",
        createdAt: {
          $gte: currentMonthStart,
          $lte: now,
        },
      }),

      User.countDocuments({
        role: "user",
        createdAt: {
          $gte: previousMonthStart,
          $lt: currentMonthStart,
        },
      }),
    ]);

    let growthRate = 0;

    if (previousMonthUsers > 0) {
      growthRate =
        ((currentMonthUsers - previousMonthUsers) /
          previousMonthUsers) *
        100;
    } else if (currentMonthUsers > 0) {
      growthRate = 100;
    }

    // ========================================
    // FINAL REPORT RESPONSE
    // ========================================

    const stats = performance[0] || {};

    return res.status(200).json({
      success: true,

      stats: {
        totalUsers,
        totalTests,

        averageWpm: Math.round(
          stats.averageWpm || 0
        ),

        averageAccuracy: Number(
          (stats.averageAccuracy || 0).toFixed(1)
        ),

        averageCpm: Math.round(
          stats.averageCpm || 0
        ),

        growthRate: Number(
          growthRate.toFixed(1)
        ),

        currentMonthUsers,
        previousMonthUsers,
      },

      monthlyGrowth,
    });
  } catch (error) {
    console.error("Admin Reports Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate admin reports.",
    });
  }
};
