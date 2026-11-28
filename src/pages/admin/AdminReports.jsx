
import { useEffect, useState } from "react";
import {
  Download,
  TrendingUp,
  Users,
  Keyboard,
  Gauge,
} from "lucide-react";

import {
  PageHeader,
  StatCard,
  Panel,
} from "../admin/AdminUI";

import { apiRequest } from "../../services/api";

function AdminReports() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTests: 0,
    averageWpm: 0,
    averageAccuracy: 0,
    averageCpm: 0,
    growthRate: 0,
    currentMonthUsers: 0,
    previousMonthUsers: 0,
  });

  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch live reports
  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/reports");

      setStats(response.stats);
      setReportData(response.monthlyGrowth || []);
    } catch (err) {
      setError(err.message || "Unable to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Export actual report data as CSV
  const exportReport = () => {
    if (!reportData.length) {
      alert("No report data available to export.");
      return;
    }

    const rows = [
      ["Month", "New Users", "Typing Tests"],
      ...reportData.map((item) => [
        item.month,
        item.users,
        item.tests,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "typemaster-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const maxUsers = Math.max(
    1,
    ...reportData.map((item) => item.users)
  );

  if (loading) {
    return (
      <div className="py-16 text-center text-gray-400">
        Loading reports...
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4 py-10 text-center">
        <p className="text-red-400">{error}</p>

        <button
          onClick={fetchReports}
          className="rounded-xl bg-yellow-400 px-5 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Reports & Analytics"
        description="Track platform growth and typing performance."
        action="Export CSV"
        onAction={exportReport}
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Users"
          value={stats.totalUsers.toLocaleString()}
          icon={Users}
        />

        <StatCard
          title="Total Tests"
          value={stats.totalTests.toLocaleString()}
          icon={Keyboard}
        />

        <StatCard
          title="Average WPM"
          value={stats.averageWpm}
          icon={Gauge}
        />

        <StatCard
          title="Growth Rate"
          value={`${stats.growthRate}%`}
          change="Compared to last month"
          icon={TrendingUp}
        />
      </div>

      <Panel title="Monthly Platform Growth">
        {reportData.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No monthly data available.
          </p>
        ) : (
          <div className="space-y-6">
            {reportData.map((item) => (
              <div
                key={item.key}
                className="space-y-2"
              >
                <div className="flex justify-between gap-3">
                  <span className="text-xs text-gray-400">
                    {item.month}
                  </span>

                  <span className="text-xs text-gray-400">
                    {item.users} users · {item.tests} tests
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-yellow-400 transition-all"
                    style={{
                      width: `${
                        (item.users / maxUsers) * 100
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-5 text-xs text-gray-400">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-yellow-400" />
            New user registrations
          </span>

          <span>
            Monthly typing test counts are shown alongside each month.
          </span>
        </div>
      </Panel>

      <Panel title="Typing Performance Summary">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white/[0.03] p-5">
            <p className="text-sm text-gray-400">
              Average WPM
            </p>

            <p className="mt-2 text-2xl font-bold text-white">
              {stats.averageWpm} WPM
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.03] p-5">
            <p className="text-sm text-gray-400">
              Average Accuracy
            </p>

            <p className="mt-2 text-2xl font-bold text-white">
              {stats.averageAccuracy}%
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.03] p-5">
            <p className="text-sm text-gray-400">
              Average CPM
            </p>

            <p className="mt-2 text-2xl font-bold text-white">
              {stats.averageCpm} CPM
            </p>
          </div>
        </div>
      </Panel>

      <p className="text-xs text-gray-500">
        Reports are calculated from registered users and saved typing
        test records in MongoDB.
      </p>
    </div>
  );
}

export default AdminReports;
