
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Trophy,
  Medal,
  Crown,
  Search,
  Zap,
  Target,
  TrendingUp,
  Filter,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "../services/api";

const tabs = [
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "All Time", value: "all" },
];

function Leaderboard() {
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("averageWpm");

  const [leaderboard, setLeaderboard] = useState([]);
  const [stats, setStats] = useState({
    totalParticipants: 0,
    highestWpm: 0,
    bestAccuracy: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch leaderboard from MongoDB
  const fetchLeaderboard = async (period = activeTab) => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(
        `/tests/leaderboard?period=${period}`
      );

      setLeaderboard(response.leaderboard || []);

      setStats({
        totalParticipants: response.totalParticipants || 0,
        highestWpm: response.highestWpm || 0,
        bestAccuracy: response.bestAccuracy || 0,
      });
    } catch (err) {
      setError(err.message || "Failed to load leaderboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard(activeTab);
  }, [activeTab]);

  // Search and sorting
  const filteredUsers = useMemo(() => {
    return [...leaderboard]
      .filter((user) => {
        const name = user.name || "";
        const email = user.email || "";

        return (
          name.toLowerCase().includes(search.toLowerCase()) ||
          email.toLowerCase().includes(search.toLowerCase())
        );
      })
      .sort((a, b) => b[sortBy] - a[sortBy]);
  }, [leaderboard, search, sortBy]);

  const topThree = leaderboard.slice(0, 3);

  const getRankStyle = (rank) => {
    if (rank === 1) return "text-yellow-400 bg-yellow-400/10";
    if (rank === 2) return "text-gray-300 bg-gray-400/10";
    if (rank === 3) return "text-orange-400 bg-orange-400/10";

    return "text-gray-400 bg-white/5";
  };

  const getPeriodLabel = () => {
    if (activeTab === "weekly") return "Last 7 days";
    if (activeTab === "monthly") return "Last 30 days";
    return "All time";
  };

  return (
    <div className="min-h-screen bg-[#09090f] text-white">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* HEADER */}
        <section className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm mb-5">
            <Trophy size={16} />
            Global Rankings
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-5">
            Typing <span className="text-yellow-400">Leaderboard</span>
          </h1>

          <p className="text-gray-400 max-w-2xl mx-auto leading-7">
            Compete with typists around the world, track your rankings,
            and challenge yourself to reach the top.
          </p>
        </section>

        {/* STATS */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-14">

          <div className="bg-[#151520] border border-white/10 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-400">Total Participants</span>
              <Medal className="text-yellow-400" />
            </div>

            <h2 className="text-3xl font-bold">
              {stats.totalParticipants.toLocaleString()}
            </h2>

            <p className="text-green-400 text-sm mt-2">
              <TrendingUp size={14} className="inline mr-1" />
              Active ranked typists
            </p>
          </div>

          <div className="bg-[#151520] border border-white/10 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-400">Highest WPM</span>
              <Zap className="text-yellow-400" />
            </div>

            <h2 className="text-3xl font-bold">
              {stats.highestWpm}
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              Best individual test
            </p>
          </div>

          <div className="bg-[#151520] border border-white/10 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-400">Best Accuracy</span>
              <Target className="text-green-400" />
            </div>

            <h2 className="text-3xl font-bold">
              {stats.bestAccuracy}%
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              Highest recorded accuracy
            </p>
          </div>
        </section>

        {/* TOP THREE */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <Crown className="text-yellow-400" size={25} />
            <h2 className="text-2xl font-bold">Top Typists</h2>
          </div>

          {loading ? (
            <div className="bg-[#151520] border border-white/10 rounded-2xl p-12 text-center">
              <RefreshCw className="animate-spin mx-auto text-yellow-400 mb-3" />
              <p className="text-gray-400">Loading top typists...</p>
            </div>
          ) : topThree.length === 0 ? (
            <div className="bg-[#151520] border border-white/10 rounded-2xl p-12 text-center">
              <Trophy size={35} className="mx-auto text-gray-500 mb-3" />
              <p className="text-gray-400">
                No typing results available for this period.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
              {topThree.map((user, index) => {
                const rank = index + 1;

                return (
                  <div
                    key={user._id}
                    className={`relative bg-[#151520] border rounded-3xl p-7 text-center transition hover:-translate-y-1 ${
                      rank === 1
                        ? "border-yellow-500/40 md:order-2 md:py-12"
                        : rank === 2
                        ? "border-gray-400/30 md:order-1"
                        : "border-orange-500/30 md:order-3"
                    }`}
                  >
                    {rank === 1 && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-yellow-500 text-black text-xs font-bold px-5 py-2 rounded-full">
                        CHAMPION
                      </div>
                    )}

                    {user.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={user.name}
                        className="w-20 h-20 rounded-full mx-auto mb-5 object-cover border border-yellow-500/30"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full mx-auto mb-5 flex items-center justify-center bg-yellow-500/10 border border-yellow-500/20 text-3xl font-bold text-yellow-300">
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                    )}

                    <div className="flex justify-center mb-3">
                      {rank === 1 ? (
                        <Crown className="text-yellow-400" size={27} />
                      ) : (
                        <Medal
                          className={
                            rank === 2
                              ? "text-gray-300"
                              : "text-orange-400"
                          }
                          size={27}
                        />
                      )}
                    </div>

                    <h3 className="text-xl font-bold">
                      {user.name}
                    </h3>

                    <p className="text-gray-500 text-sm mt-1">
                      Rank #{rank}
                    </p>

                    <div className="mt-7 mb-5">
                      <h2 className="text-4xl font-bold text-yellow-400">
                        {user.averageWpm}
                      </h2>
                      <p className="text-gray-500 text-sm mt-1">
                        Average WPM
                      </p>
                    </div>

                    <div className="flex justify-center gap-6 text-sm">
                      <div>
                        <p className="text-gray-400">Accuracy</p>
                        <p className="font-semibold text-green-400 mt-1">
                          {user.averageAccuracy}%
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-400">Tests</p>
                        <p className="font-semibold mt-1">
                          {user.totalTests}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ALL RANKINGS */}
        <section>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-7">
            <div>
              <h2 className="text-2xl font-bold">All Rankings</h2>
              <p className="text-gray-500 text-sm mt-2">
                Explore and compare typing performances.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {/* SEARCH */}
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search users..."
                  className="bg-[#151520] border border-white/10 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-yellow-500 w-full sm:w-56"
                />
              </div>

              {/* SORT */}
              <div className="flex items-center gap-2 bg-[#151520] border border-white/10 rounded-xl px-3">
                <Filter size={16} className="text-gray-500" />

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent py-3 outline-none text-gray-300"
                >
                  <option className="bg-[#151520]" value="averageWpm">
                    Sort by WPM
                  </option>
                  <option className="bg-[#151520]" value="averageAccuracy">
                    Sort by Accuracy
                  </option>
                  <option className="bg-[#151520]" value="totalTests">
                    Sort by Tests
                  </option>
                </select>
              </div>

              <button
                onClick={() => fetchLeaderboard()}
                disabled={loading}
                className="flex items-center gap-2 bg-[#151520] border border-white/10 rounded-xl px-4 py-3 text-gray-300 hover:border-yellow-500 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* PERIOD TABS */}
          <div className="flex flex-wrap gap-3 mb-6">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === tab.value
                    ? "bg-yellow-600 text-white"
                    : "bg-[#151520] border border-white/10 text-gray-400 hover:border-yellow-500"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="text-gray-500 text-sm mb-4">
            Showing real rankings: {getPeriodLabel()}
          </p>

          {/* ERROR */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-5 text-red-400">
              {error}
              <button
                onClick={() => fetchLeaderboard()}
                className="underline ml-2"
              >
                Try again
              </button>
            </div>
          )}

          {/* TABLE */}
          <div className="bg-[#151520] border border-white/10 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-white/[0.03] border-b border-white/10">
                  <tr className="text-gray-400 text-sm">
                    <th className="px-6 py-5 font-medium">Rank</th>
                    <th className="px-6 py-5 font-medium">User</th>
                    <th className="px-6 py-5 font-medium">Average WPM</th>
                    <th className="px-6 py-5 font-medium">Accuracy</th>
                    <th className="px-6 py-5 font-medium">Tests</th>
                    <th className="px-6 py-5 font-medium">Highest WPM</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="text-center py-12 text-gray-400">
                        <RefreshCw className="animate-spin mx-auto mb-3 text-yellow-400" />
                        Loading rankings...
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-12 text-gray-500">
                        No users found. Try another search.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user, index) => (
                      <tr
                        key={user._id}
                        className="border-b border-white/5 hover:bg-white/[0.03] transition"
                      >
                        <td className="px-6 py-5">
                          <span
                            className={`w-9 h-9 rounded-lg inline-flex items-center justify-center font-bold text-sm ${getRankStyle(index + 1)}`}
                          >
                            #{index + 1}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            {user.profileImage ? (
                              <img
                                src={user.profileImage}
                                alt={user.name}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-300 font-bold">
                                {user.name?.charAt(0)?.toUpperCase() || "U"}
                              </div>
                            )}

                            <div>
                              <p className="font-semibold">{user.name}</p>
                              <p className="text-gray-500 text-xs mt-1">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <span className="font-bold text-yellow-400">
                            {user.averageWpm}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-green-400">
                          {user.averageAccuracy}%
                        </td>

                        <td className="px-6 py-5 text-gray-400">
                          {user.totalTests}
                        </td>

                        <td className="px-6 py-5 text-gray-300">
                          {user.highestWpm} WPM
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mt-16 rounded-3xl bg-gradient-to-r from-yellow-700/30 to-blue-700/20 border border-yellow-500/20 p-8 md:p-12 text-center">
          <Trophy
            size={35}
            className="text-yellow-400 mx-auto mb-5"
          />

          <h2 className="text-3xl font-bold mb-4">
            Want to Join the Leaderboard?
          </h2>

          <p className="text-gray-400 mb-7">
            Take a typing test, improve your WPM, and compete with others.
          </p>

          <Link
            to="/typing-test"
            className="inline-flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 px-7 py-3 rounded-xl font-semibold transition"
          >
            Start Typing Test
            <Zap size={18} />
          </Link>
        </section>
      </main>
    </div>
  );
}

export default Leaderboard;
