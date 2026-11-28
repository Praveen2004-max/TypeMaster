
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Users,
  Keyboard,
  Gauge,
  Target,
  TrendingUp,
  Activity,
  ArrowUpRight,
} from "lucide-react";

import { PageHeader, StatCard, Panel } from "../admin/AdminUI";
import { apiRequest } from "../../services/api";

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest("/admin/stats");

        setDashboard(response);
      } catch (err) {
        setError(err.message || "Unable to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-yellow-400 border-t-transparent" />
          <p className="mt-4 text-sm text-gray-400">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6">
        <p className="text-red-400">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-yellow-400 px-4 py-2 text-sm text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  const stats = dashboard?.stats || {};
  const weeklyData = dashboard?.weeklyActivity || [];
  const recentUsers = dashboard?.recentUsers || [];

  const maxActivity = Math.max(
    1,
    ...weeklyData.map((item) => item.value)
  );

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-8">

      <PageHeader
        title="Dashboard Overview"
        description="Welcome back! Here's what's happening on TypeMaster."
      />

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Users"
          value={(stats.totalUsers || 0).toLocaleString()}
          change="Registered users"
          icon={Users}
        />

        <StatCard
          title="Active Users"
          value={(stats.activeUsers || 0).toLocaleString()}
          change="Currently active accounts"
          icon={Keyboard}
        />

        <StatCard
          title="New Users"
          value={(stats.newUsers || 0).toLocaleString()}
          change="Last 7 days"
          icon={Gauge}
        />

        <StatCard
          title="Admin Accounts"
          value={(stats.totalAdmins || 0).toLocaleString()}
          change="Administrator accounts"
          icon={Target}
        />

      </div>

      {/* Dashboard Panels */}
      <div className="grid gap-6 xl:grid-cols-3">

        {/* Weekly Activity */}
        <Panel
          title="Weekly User Activity"
          action={
            <span className="text-xs text-gray-500">
              Last 7 days
            </span>
          }
        >
          <div className="flex h-64 items-end justify-between gap-3 pt-5">

            {weeklyData.map((item) => (
              <div
                key={item.date}
                className="flex h-full flex-1 flex-col items-center justify-end gap-3"
              >
                <div className="flex h-full w-full items-end">
                  <div
                    style={{
                      height: `${(item.value / maxActivity) * 100}%`,
                      minHeight: item.value > 0 ? "5px" : "0px",
                    }}
                    className="w-full rounded-t-lg bg-gradient-to-t from-yellow-400 to-yellow-400 transition hover:opacity-80"
                    title={`${item.value} new users`}
                  />
                </div>

                <span className="text-xs text-gray-500">
                  {item.day}
                </span>
              </div>
            ))}

          </div>

          <p className="mt-4 text-xs text-gray-500">
            New user registrations per day.
          </p>
        </Panel>

        {/* Platform Summary */}
        <Panel title="Platform Summary">

          <div className="space-y-6">

            {[
              {
                label: "Active users",
                value: stats.activeUsers || 0,
                total: stats.totalUsers || 0,
              },
              {
                label: "Inactive users",
                value: stats.inactiveUsers || 0,
                total: stats.totalUsers || 0,
              },
              {
                label: "Admin accounts",
                value: stats.totalAdmins || 0,
                total: (stats.totalAdmins || 0) + (stats.totalUsers || 0),
              },
            ].map((item) => {
              const percentage =
                item.total > 0
                  ? (item.value / item.total) * 100
                  : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-gray-400">
                      {item.label}
                    </span>

                    <span className="font-semibold text-white">
                      {item.value.toLocaleString()}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-yellow-400"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}

          </div>

          <div className="mt-8 rounded-xl bg-yellow-400/10 p-4">
            <div className="flex items-center gap-2 text-yellow-400">
              <TrendingUp size={18} />
              <span className="text-sm font-semibold">
                New registrations
              </span>
            </div>

            <p className="mt-2 text-2xl font-bold text-white">
              +{stats.newUsers || 0}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Users registered in the last 7 days
            </p>
          </div>

        </Panel>

        {/* Recent Users */}
        <Panel title="Recent Registrations">

          <div className="space-y-5">

            {recentUsers.length > 0 ? (
              recentUsers.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center gap-3"
                >

                  {user.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.fullName}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow-400/20 font-bold text-yellow-400">
                      {user.fullName?.charAt(0)?.toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {user.fullName}
                    </p>

                    <p className="truncate text-xs text-gray-400">
                      {user.email}
                    </p>

                    <p className="mt-1 text-[11px] text-gray-500">
                      {formatDate(user.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`text-xs ${
                      user.isActive
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {user.isActive ? "Active" : "Inactive"}
                  </span>

                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">
                No users registered yet.
              </p>
            )}

          </div>

        </Panel>

      </div>

      {/* Quick Management */}
      <Panel title="Quick Management">

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {[
            ["Manage Users", "/admin/users"],
            ["Typing Tests", "/admin/tests"],
            ["Manage Lessons", "/admin/lessons"],
            ["View Reports", "/admin/reports"],
          ].map(([label, link]) => (
            <Link
              key={label}
              to={link}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm text-gray-300 transition hover:border-yellow-400/40 hover:bg-yellow-400/10 hover:text-white"
            >
              {label}
              <ArrowUpRight size={17} />
            </Link>
          ))}

        </div>

      </Panel>

      <p className="text-xs text-gray-500">
        Dashboard data is fetched securely from the TypeMaster backend.
      </p>

    </div>
  );
}

export default AdminDashboard;
