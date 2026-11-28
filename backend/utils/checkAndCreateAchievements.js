
import Test from "../models/Test.js";
import UserAchievement from "../models/UserAchievement.js";
import createNotification from "./createNotification.js";

const ACHIEVEMENTS = [
  {
    code: "FIRST_TEST",
    title: "First Step",
    description: "You completed your first typing test!",
    icon: "🎯",
    condition: ({ totalTests }) => totalTests >= 1,
  },
  {
    code: "TESTS_10",
    title: "Dedicated Typist",
    description: "You completed 10 typing tests!",
    icon: "🔥",
    condition: ({ totalTests }) => totalTests >= 10,
  },
  {
    code: "TESTS_50",
    title: "Typing Enthusiast",
    description: "You completed 50 typing tests!",
    icon: "⚡",
    condition: ({ totalTests }) => totalTests >= 50,
  },
  {
    code: "TESTS_100",
    title: "Typing Master",
    description: "You completed 100 typing tests!",
    icon: "👑",
    condition: ({ totalTests }) => totalTests >= 100,
  },
  {
    code: "SPEED_50",
    title: "Speed Starter",
    description: "You achieved 50 WPM!",
    icon: "🚀",
    condition: ({ bestWpm }) => bestWpm >= 50,
  },
  {
    code: "SPEED_75",
    title: "Speed Pro",
    description: "You achieved 75 WPM!",
    icon: "💨",
    condition: ({ bestWpm }) => bestWpm >= 75,
  },
  {
    code: "SPEED_100",
    title: "Speed Legend",
    description: "You achieved 100 WPM!",
    icon: "🏆",
    condition: ({ bestWpm }) => bestWpm >= 100,
  },
  {
    code: "PERFECT_ACCURACY",
    title: "Perfect Accuracy",
    description: "You achieved 100% typing accuracy!",
    icon: "💎",
    condition: ({ bestAccuracy }) => bestAccuracy >= 100,
  },
];

const checkAndCreateAchievements = async (userId) => {
  try {
    const stats = await Test.aggregate([
      {
        $match: {
          user: userId,
          status: "Completed",
        },
      },
      {
        $group: {
          _id: null,
          totalTests: { $sum: 1 },
          bestWpm: { $max: "$wpm" },
          bestAccuracy: { $max: "$accuracy" },
        },
      },
    ]);

    const userStats = stats[0] || {
      totalTests: 0,
      bestWpm: 0,
      bestAccuracy: 0,
    };

    const unlockedAchievements = [];

    for (const achievement of ACHIEVEMENTS) {
      if (!achievement.condition(userStats)) {
        continue;
      }

      try {
        const result = await UserAchievement.findOneAndUpdate(
          {
            user: userId,
            code: achievement.code,
          },
          {
            $setOnInsert: {
              user: userId,
              code: achievement.code,
              title: achievement.title,
              description: achievement.description,
              icon: achievement.icon,
              unlockedAt: new Date(),
            },
          },
          {
            upsert: true,
            new: true,
            rawResult: true,
          }
        );

        // A newly inserted record has no previous value.
        if (result?.lastErrorObject?.upserted) {
          unlockedAchievements.push(result.value);
        }
      } catch (error) {
        // Another request may have unlocked the same achievement.
        if (error.code !== 11000) {
          throw error;
        }
      }
    }

    for (const achievement of unlockedAchievements) {
      try {
        await createNotification({
          recipient: userId,
          title: `Achievement Unlocked: ${achievement.title}`,
          message: achievement.description,
          type: "achievement",
          link: "/achievements",
        });
      } catch (notificationError) {
        console.error(
          "Achievement notification error:",
          notificationError.message
        );
      }
    }

    return unlockedAchievements;
  } catch (error) {
    console.error("Achievement checker error:", error.message);
    return [];
  }
};

export default checkAndCreateAchievements;
