
import { useEffect, useMemo, useState } from "react";
import {
  History as HistoryIcon,
  Search,
  Keyboard,
  Target,
  Zap,
  CalendarDays,
  TrendingUp,
  Trash2,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";

function History() {
  const [tests, setTests] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Load logged-in user's typing history
  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/tests/my-tests");

      const history = Array.isArray(response)
        ? response
        : response.tests || response.data || [];

      setTests(history);
    } catch (err) {
      setError(err.message || "Unable to load typing history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Format date and time
  const formatDate = (date) => {
    if (!date) return { date: "N/A", time: "" };

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return { date: "N/A", time: "" };
    }

    return {
      date: parsedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      time: parsedDate.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  // Result label based on WPM
  const getResult = (wpm) => {
    if (wpm >= 60) return "Excellent";
    if (wpm >= 50) return "Great";
    if (wpm >= 40) return "Good";
    return "Average";
  };

  const getResultColor = (wpm) => {
    if (wpm >= 60) {
      return "border-green-500/20 bg-green-500/10 text-green-400";
    }

    if (wpm >= 50) {
      return "border-blue-500/20 bg-blue-500/10 text-blue-400";
    }

    if (wpm >= 40) {
      return "border-yellow-500/20 bg-yellow-500/10 text-yellow-400";
    }

    return "border-orange-500/20 bg-orange-500/10 text-orange-400";
  };

  // Search and filter
  const filteredTests = useMemo(() => {
    return tests.filter((test) => {
      const title = String(test.mode || "Typing Test");

      const matchesSearch = title
        .toLowerCase()
        .includes(search.toLowerCase());

      const wpm = Number(test.wpm) || 0;

      const matchesFilter =
        filter === "All" ||
        (filter === "Excellent" && wpm >= 60) ||
        (filter === "Great" && wpm >= 50 && wpm < 60) ||
        (filter === "Other" && wpm < 50);

      return matchesSearch && matchesFilter;
    });
  }, [tests, search, filter]);

  // Statistics
  const averageWpm = tests.length
    ? Math.round(
        tests.reduce((total, test) => total + (Number(test.wpm) || 0), 0) /
          tests.length
      )
    : 0;

  const averageAccuracy = tests.length
    ? Math.round(
        tests.reduce(
          (total, test) => total + (Number(test.accuracy) || 0),
          0
        ) / tests.length
      )
    : 0;

  const bestWpm = tests.length
    ? Math.max(...tests.map((test) => Number(test.wpm) || 0))
    : 0;

  // Delete test from database
  const deleteTest = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this typing test?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await apiRequest(`/tests/my-tests/${id}`, {
        method: "DELETE",
      });

      setTests((previous) =>
        previous.filter((test) => test._id !== id)
      );
    } catch (err) {
      alert(err.message || "Unable to delete test.");
    } finally {
      setDeletingId(null);
    }
  };

  const stats = [
    {
      title: "Total Tests",
      value: tests.length,
      icon: HistoryIcon,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Average WPM",
      value: averageWpm,
      icon: Zap,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
    },
    {
      title: "Best WPM",
      value: bestWpm,
      icon: TrendingUp,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    {
      title: "Average Accuracy",
      value: `${averageAccuracy}%`,
      icon: Target,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
  ];

  return (
    <div className="min-h-screen bg-[#09090f] px-4 py-10 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-purple-400">
              YOUR PROGRESS
            </p>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Typing History
            </h1>

            <p className="mt-2 text-gray-400">
              Review your previous typing test performances.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchHistory}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 font-semibold transition hover:bg-white/5 disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <Link
              to="/typing-test"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-semibold transition hover:bg-purple-700"
            >
              <Keyboard size={19} />
              New Typing Test
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-white/10 bg-[#11111b] p-6"
              >
                <div className="mb-5 flex items-center justify-between">
                  <p className="text-sm text-gray-400">
                    {stat.title}
                  </p>

                  <div className={`rounded-xl p-3 ${stat.bg} ${stat.color}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <h2 className="text-3xl font-bold">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* History Table */}
        <div className="rounded-2xl border border-white/10 bg-[#11111b] p-5 sm:p-7">
          <div className="mb-7">
            <h2 className="text-xl font-bold">
              All Test Results
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Your saved typing test activity
            </p>
          </div>

          {/* Search and Filter */}
          <div className="mb-6 flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                type="text"
                placeholder="Search test..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#09090f] py-3 pl-12 pr-4 text-white outline-none transition focus:border-purple-500"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none focus:border-purple-500"
            >
              <option value="All">All Results</option>
              <option value="Excellent">Excellent (60+ WPM)</option>
              <option value="Great">Great (50–59 WPM)</option>
              <option value="Other">Below 50 WPM</option>
            </select>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="py-16 text-center">
              <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-purple-500/20 border-t-purple-500" />
              <p className="text-gray-400">
                Loading your typing history...
              </p>
            </div>
          ) : error ? (
            <div className="py-12 text-center">
              <p className="mb-4 text-red-400">{error}</p>

              <button
                onClick={fetchHistory}
                className="rounded-xl bg-purple-600 px-5 py-2.5 font-semibold hover:bg-purple-700"
              >
                Try Again
              </button>
            </div>
          ) : filteredTests.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead>
                  <tr className="border-b border-white/10 text-sm text-gray-400">
                    <th className="px-4 py-4 font-medium">Test</th>
                    <th className="px-4 py-4 font-medium">Date & Time</th>
                    <th className="px-4 py-4 font-medium">WPM</th>
                    <th className="px-4 py-4 font-medium">Accuracy</th>
                    <th className="px-4 py-4 font-medium">Duration</th>
                    <th className="px-4 py-4 font-medium">Result</th>
                    <th className="px-4 py-4 font-medium">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTests.map((test) => {
                    const dateTime = formatDate(test.createdAt);
                    const wpm = Number(test.wpm) || 0;
                    const accuracy = Number(test.accuracy) || 0;
                    const duration = Number(test.duration) || 0;

                    return (
                      <tr
                        key={test._id}
                        className="border-b border-white/5 transition hover:bg-white/[0.03]"
                      >
                        <td className="px-4 py-5 font-medium capitalize">
                          {(test.mode || "Typing Test").replaceAll("-", " ")}
                        </td>

                        <td className="px-4 py-5">
                          <div className="flex items-center gap-2 text-sm text-gray-400">
                            <CalendarDays size={15} />
                            {dateTime.date}
                          </div>

                          <p className="mt-1 pl-5 text-xs text-gray-500">
                            {dateTime.time}
                          </p>
                        </td>

                        <td className="px-4 py-5 font-bold text-purple-400">
                          {wpm}
                        </td>

                        <td className="px-4 py-5 font-semibold text-green-400">
                          {accuracy}%
                        </td>

                        <td className="px-4 py-5 text-gray-400">
                          {duration} sec
                        </td>

                        <td className="px-4 py-5">
                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-semibold ${getResultColor(wpm)}`}
                          >
                            {getResult(wpm)}
                          </span>
                        </td>

                        <td className="px-4 py-5">
                          <button
                            onClick={() => deleteTest(test._id)}
                            disabled={deletingId === test._id}
                            title="Delete test"
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
                          >
                            {deletingId === test._id ? (
                              <span className="text-xs">...</span>
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-16 text-center">
              <HistoryIcon
                size={40}
                className="mx-auto mb-4 text-gray-600"
              />

              <h3 className="text-lg font-semibold">
                {tests.length === 0
                  ? "No typing tests yet"
                  : "No results found"}
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {tests.length === 0
                  ? "Complete your first typing test to see your history here."
                  : "Try another search or filter."}
              </p>

              {tests.length === 0 && (
                <Link
                  to="/typing-test"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-semibold hover:bg-purple-700"
                >
                  <Keyboard size={18} />
                  Start Typing Test
                </Link>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 rounded-xl border border-purple-500/20 bg-purple-500/5 p-5">
          <p className="text-sm leading-6 text-gray-400">
            <span className="font-semibold text-purple-400">Note:</span>{" "}
            Your history is loaded from your account. Deleted tests are
            removed from the database permanently.
          </p>
        </div>
      </div>
    </div>
  );
}

export default History;
