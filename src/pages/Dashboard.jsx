
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Target,
  Zap,
  Trophy,
  Keyboard,
  CalendarDays,
  ArrowRight,
  Medal,
  Star,
  Flame,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";

const DAILY_GOAL_MINUTES = 30;

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(date) {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStreak(tests) {
  const completedDates = new Set(
    tests.map((test) => getDateKey(new Date(test.createdAt)))
  );

  const today = new Date();
  const todayKey = getDateKey(today);

  // Allow the streak to continue if the user last practiced yesterday.
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let currentDate = completedDates.has(todayKey)
    ? today
    : yesterday;

  if (!completedDates.has(getDateKey(currentDate))) {
    return 0;
  }

  let streak = 0;

  while (completedDates.has(getDateKey(currentDate))) {
    streak++;
    currentDate = new Date(currentDate);
    currentDate.setDate(currentDate.getDate() - 1);
  }

  return streak;
}

function Dashboard() {
  const [activePeriod, setActivePeriod] = useState("Week");
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch logged-in user's typing tests
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest("/tests/my-tests");

        const testList = Array.isArray(response)
          ? response
          : response.tests || response.data || [];

        setTests(
          testList
            .filter((test) => test.createdAt)
            .sort(
              (a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
            )
        );
      } catch (err) {
        setError(err.message || "Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Calculate real statistics
  const stats = useMemo(() => {
    if (!tests.length) {
      return {
        totalTests: 0,
        averageWpm: 0,
        bestWpm: 0,
        averageAccuracy: 0,
      };
    }

    const totalWpm = tests.reduce(
      (sum, test) => sum + Number(test.wpm || 0),
      0
    );

    const totalAccuracy = tests.reduce(
      (sum, test) => sum + Number(test.accuracy || 0),
      0
    );

    return {
      totalTests: tests.length,
      averageWpm: Math.round(totalWpm / tests.length),
      bestWpm: Math.max(...tests.map((test) => Number(test.wpm || 0))),
      averageAccuracy: Math.round(
        totalAccuracy / tests.length
      ),
    };
  }, [tests]);

  // Today's practice time
  const todayMinutes = useMemo(() => {
    const todayKey = getDateKey(new Date());

    const seconds = tests
      .filter(
        (test) =>
          getDateKey(new Date(test.createdAt)) === todayKey
      )
      .reduce(
        (sum, test) => sum + Number(test.duration || 0),
        0
      );

    return Math.round(seconds / 60);
  }, [tests]);

  const goalPercentage = Math.min(
    100,
    Math.round((todayMinutes / DAILY_GOAL_MINUTES) * 100)
  );

  const remainingMinutes = Math.max(
    0,
    DAILY_GOAL_MINUTES - todayMinutes
  );

  const streak = useMemo(() => getStreak(tests), [tests]);

  // Chart data based on selected period
  const chartData = useMemo(() => {
    const now = new Date();

    if (activePeriod === "Week") {
      const days = [];

      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);

        const key = getDateKey(date);

        const dayTests = tests.filter(
          (test) =>
            getDateKey(new Date(test.createdAt)) === key
        );

        const averageWpm = dayTests.length
          ? Math.round(
              dayTests.reduce(
                (sum, test) => sum + Number(test.wpm || 0),
                0
              ) / dayTests.length
            )
          : 0;

        days.push({
          day: date.toLocaleDateString("en-US", {
            weekday: "short",
          }),
          wpm: averageWpm,
        });
      }

      return days;
    }

    if (activePeriod === "Month") {
      const weeks = [];

      for (let i = 3; i >= 0; i--) {
        const end = new Date(now);
        end.setHours(23, 59, 59, 999);
        end.setDate(now.getDate() - i * 7);

        const start = new Date(end);
        start.setDate(end.getDate() - 6);
        start.setHours(0, 0, 0, 0);

        const weekTests = tests.filter((test) => {
          const date = new Date(test.createdAt);
          return date >= start && date <= end;
        });

        const averageWpm = weekTests.length
          ? Math.round(
              weekTests.reduce(
                (sum, test) => sum + Number(test.wpm || 0),
                0
              ) / weekTests.length
            )
          : 0;

        weeks.push({
          day: `Week ${4 - i}`,
          wpm: averageWpm,
        });
      }

      return weeks;
    }

    // Current year: monthly average WPM
    const months = [];

    for (let i = 11; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      const monthTests = tests.filter((test) => {
        const testDate = new Date(test.createdAt);

        return (
          testDate.getMonth() === date.getMonth() &&
          testDate.getFullYear() === date.getFullYear()
        );
      });

      const averageWpm = monthTests.length
        ? Math.round(
            monthTests.reduce(
              (sum, test) => sum + Number(test.wpm || 0),
              0
            ) / monthTests.length
          )
        : 0;

      months.push({
        day: date.toLocaleDateString("en-US", {
          month: "short",
        }),
        wpm: averageWpm,
      });
    }

    return months;
  }, [tests, activePeriod]);

  // Achievements calculated from real performance
  const achievements = [
    {
      title: "First Test",
      description: "Complete your first typing test",
      icon: Keyboard,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      unlocked: stats.totalTests >= 1,
    },
    {
      title: "Speed Master",
      description: "Reach 60 WPM",
      icon: Zap,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
      unlocked: stats.bestWpm >= 60,
    },
    {
      title: "Accuracy Pro",
      description: "Reach 95% accuracy",
      icon: Target,
      color: "text-green-400",
      bg: "bg-green-500/10",
      unlocked: tests.some(
        (test) => Number(test.accuracy) >= 95
      ),
    },
    {
      title: "Typing Legend",
      description: "Reach 100 WPM",
      icon: Trophy,
      color: "text-yellow-400",
      bg: "bg-yellow-400/10",
      unlocked: stats.bestWpm >= 100,
    },
  ];

  const statCards = [
    {
      title: "Total Tests",
      value: stats.totalTests,
      change: "Completed tests",
      icon: Keyboard,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Average WPM",
      value: stats.averageWpm,
      change: "Average typing speed",
      icon: Zap,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
    },
    {
      title: "Best WPM",
      value: stats.bestWpm,
      change: "Personal record",
      icon: Trophy,
      color: "text-yellow-400",
      bg: "bg-yellow-400/10",
    },
    {
      title: "Average Accuracy",
      value: `${stats.averageAccuracy}%`,
      change: "Average accuracy",
      icon: Target,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
  ];

  return (
    <div className="min-h-screen bg-[#09090f] px-4 py-10 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-yellow-400">
              PERSONAL OVERVIEW
            </p>

            <h1 className="text-3xl font-bold sm:text-4xl">
              My Dashboard
            </h1>

            <p className="mt-2 text-gray-400">
              Track your typing progress and improve your skills.
            </p>
          </div>

          <Link
            to="/typing-test"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 font-semibold transition hover:bg-yellow-400"
          >
            <Keyboard size={19} />
            Start Typing Test
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
            <button
              onClick={() => window.location.reload()}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Welcome Card */}
        <div className="mb-8 overflow-hidden rounded-2xl border border-yellow-400/20 bg-gradient-to-r from-yellow-400/50 via-[#17152b] to-blue-900/40 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-yellow-400">
                <Flame size={20} />
                <span className="text-sm font-semibold">
                  Keep Going!
                </span>
              </div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                You're making progress.
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-gray-300">
                Consistent practice is the key to becoming a faster
                and more accurate typist. Keep practicing every day.
              </p>
            </div>

            <div className="flex min-w-[150px] items-center gap-4 rounded-xl border border-white/10 bg-black/20 p-5">
              <div className="rounded-xl bg-orange-500/10 p-3 text-orange-400">
                <Flame size={28} />
              </div>

              <div>
                <p className="text-3xl font-bold">
                  {loading ? "..." : `${streak} Days`}
                </p>
                <p className="text-sm text-gray-400">
                  Practice streak
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-white/10 bg-[#11111b] p-6 transition hover:-translate-y-1 hover:border-yellow-400/40"
              >
                <div className="mb-5 flex items-center justify-between">
                  <p className="text-sm text-gray-400">
                    {item.title}
                  </p>

                  <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <h3 className="text-3xl font-bold">
                  {loading ? "..." : item.value}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  {item.change}
                </p>
              </div>
            );
          })}
        </div>

        {/* Chart and Goal */}
        <div className="mb-10 grid grid-cols-1 gap-6 xl:grid-cols-3">

          {/* Performance Chart */}
          <div className="rounded-2xl border border-white/10 bg-[#11111b] p-5 sm:p-7 xl:col-span-2">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">
                  Typing Performance
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Your average WPM improvement over time
                </p>
              </div>

              <select
                value={activePeriod}
                onChange={(e) => setActivePeriod(e.target.value)}
                className="rounded-lg border border-white/10 bg-[#1b1b29] px-4 py-2 text-sm text-white outline-none focus:border-yellow-400"
              >
                <option value="Week">This Week</option>
                <option value="Month">This Month</option>
                <option value="Year">This Year</option>
              </select>
            </div>

            <div className="h-[280px] w-full">
              {loading ? (
                <div className="flex h-full items-center justify-center text-gray-400">
                  Loading performance...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient
                        id="wpmGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#a855f7"
                          stopOpacity={0.4}
                        />
                        <stop
                          offset="95%"
                          stopColor="#a855f7"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#292938"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="day"
                      stroke="#77778a"
                      tickLine={false}
                      axisLine={false}
                    />

                    <YAxis
                      stroke="#77778a"
                      tickLine={false}
                      axisLine={false}
                      domain={[0, "auto"]}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#181825",
                        border: "1px solid #38384d",
                        borderRadius: "12px",
                        color: "#fff",
                      }}
                      formatter={(value) => [`${value} WPM`, "Average Speed"]}
                    />

                    <Area
                      type="monotone"
                      dataKey="wpm"
                      stroke="#a855f7"
                      strokeWidth={3}
                      fill="url(#wpmGradient)"
                      activeDot={{ r: 6 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            {!loading && tests.length === 0 && (
              <p className="mt-2 text-center text-xs text-gray-500">
                Complete a typing test to see your performance chart.
              </p>
            )}
          </div>

          {/* Daily Goal */}
          <div className="rounded-2xl border border-white/10 bg-[#11111b] p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-green-500/10 p-3 text-green-400">
                <Target size={22} />
              </div>

              <div>
                <h2 className="font-bold">Daily Goal</h2>
                <p className="text-sm text-gray-400">
                  Your daily target
                </p>
              </div>
            </div>

            <div className="my-8 flex justify-center">
              <div
                className="relative flex h-44 w-44 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(#22c55e 0deg ${goalPercentage * 3.6}deg, #252535 ${goalPercentage * 3.6}deg 360deg)`,
                }}
              >
                <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-[#11111b]">
                  <span className="text-4xl font-bold">
                    {loading ? "..." : `${goalPercentage}%`}
                  </span>

                  <span className="mt-1 text-sm text-gray-400">
                    Completed
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">
                  Practice time
                </span>

                <span className="font-semibold">
                  {loading ? "..." : `${todayMinutes} / ${DAILY_GOAL_MINUTES} min`}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-[#292938]">
                <div
                  className="h-full rounded-full bg-green-500 transition-all"
                  style={{ width: `${goalPercentage}%` }}
                />
              </div>

              <p className="text-center text-sm text-gray-400">
                {loading
                  ? "Calculating your progress..."
                  : remainingMinutes === 0
                    ? "Congratulations! Daily goal completed."
                    : `${remainingMinutes} minutes left to reach your daily goal!`}
              </p>
            </div>
          </div>
        </div>

        {/* Recent Tests */}
        <div className="mb-10 rounded-2xl border border-white/10 bg-[#11111b] p-5 sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">
                Recent Typing Tests
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                Your latest practice sessions
              </p>
            </div>

            <Link
              to="/typing-test"
              className="flex items-center gap-2 text-sm font-semibold text-yellow-400 hover:text-yellow-400"
            >
              Practice Again <ArrowRight size={16} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="border-b border-white/10 text-sm text-gray-400">
                  <th className="px-4 py-4 font-medium">Test Name</th>
                  <th className="px-4 py-4 font-medium">Date</th>
                  <th className="px-4 py-4 font-medium">WPM</th>
                  <th className="px-4 py-4 font-medium">Accuracy</th>
                  <th className="px-4 py-4 font-medium">Duration</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-4 py-10 text-center text-gray-400"
                    >
                      Loading your tests...
                    </td>
                  </tr>
                ) : tests.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-4 py-10 text-center text-gray-400"
                    >
                      No typing tests completed yet.
                      <br />
                      <Link
                        to="/typing-test"
                        className="mt-3 inline-block text-yellow-400 hover:text-yellow-400"
                      >
                        Start your first test
                      </Link>
                    </td>
                  </tr>
                ) : (
                  tests.slice(0, 5).map((test) => (
                    <tr
                      key={test._id || test.id}
                      className="border-b border-white/5 transition hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-5 font-medium capitalize">
                        {String(test.mode || "Typing Practice").replaceAll("-", " ")}
                      </td>

                      <td className="px-4 py-5 text-sm text-gray-400">
                        {formatDate(test.createdAt)}
                      </td>

                      <td className="px-4 py-5 font-semibold text-yellow-400">
                        {test.wpm}
                      </td>

                      <td className="px-4 py-5 text-green-400">
                        {test.accuracy}%
                      </td>

                      <td className="px-4 py-5 text-gray-400">
                        {test.duration} sec
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Achievements */}
        <div className="mb-10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">
                Achievements
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                Unlock rewards as you improve
              </p>
            </div>

            <Trophy className="text-yellow-400" size={25} />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {achievements.map((achievement) => {
              const Icon = achievement.icon;

              return (
                <div
                  key={achievement.title}
                  className={`rounded-2xl border p-5 ${
                    achievement.unlocked
                      ? "border-yellow-400/20 bg-[#11111b]"
                      : "border-white/5 bg-[#0e0e16] opacity-60"
                  }`}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div
                      className={`rounded-xl p-3 ${achievement.bg} ${achievement.color}`}
                    >
                      <Icon size={24} />
                    </div>

                    {achievement.unlocked ? (
                      <Star size={18} className="text-yellow-400" />
                    ) : (
                      <span className="text-xs text-gray-500">
                        Locked
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold">
                    {achievement.title}
                  </h3>

                  <p className="mt-2 text-sm leading-5 text-gray-400">
                    {achievement.description}
                  </p>

                  {achievement.unlocked && (
                    <p className="mt-4 text-xs font-semibold text-green-400">
                      Unlocked
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Link
            to="/practice"
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#11111b] p-6 transition hover:border-yellow-400/40"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-yellow-400/10 p-3 text-yellow-400">
                <Activity size={25} />
              </div>

              <div>
                <h3 className="font-bold">Practice Lessons</h3>
                <p className="mt-1 text-sm text-gray-400">
                  Improve your typing skills
                </p>
              </div>
            </div>

            <ArrowRight className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-yellow-400" />
          </Link>

          <Link
            to="/leaderboard"
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#11111b] p-6 transition hover:border-yellow-400/40"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-yellow-500/10 p-3 text-yellow-400">
                <Medal size={25} />
              </div>

              <div>
                <h3 className="font-bold">Leaderboard</h3>
                <p className="mt-1 text-sm text-gray-400">
                  Compare your typing speed
                </p>
              </div>
            </div>

            <ArrowRight className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-yellow-400" />
          </Link>
        </div>

        <p className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-gray-500">
          <CalendarDays size={14} />
          Dashboard statistics are calculated from your saved typing tests.
        </p>
      </div>
    </div>
  );
}

export default Dashboard;
