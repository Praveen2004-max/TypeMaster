
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Shield,
  Palette,
  Moon,
  Sun,
  Save,
  Lock,
  LogOut,
  ChevronRight,
  CheckCircle2,
  RefreshCw,
  Volume2,
} from "lucide-react";
import { apiRequest } from "../services/api";

const defaultSettings = {
  theme: "dark",
  emailNotifications: true,
  achievementNotifications: true,
  weeklyReports: false,
  soundEffects: true,
  showProfile: true,
  showLeaderboard: true,
};

function Settings() {
  const navigate = useNavigate();

  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load settings from backend
  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/user-settings");

      setSettings({
        ...defaultSettings,
        ...(response.settings || response.data || {}),
      });
    } catch (err) {
      setError(err.message || "Unable to load your settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Update local settings state
  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setMessage("");
    setError("");
  };

  // Save settings to MongoDB
  const saveSettings = async () => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await apiRequest("/user-settings", {
        method: "PUT",
        body: JSON.stringify(settings),
      });

      setSettings({
        ...defaultSettings,
        ...(response.settings || settings),
      });

      setMessage(
        response.message || "Your settings have been saved successfully!"
      );
    } catch (err) {
      setError(err.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  // Logout
  const handleLogout = () => {
    const confirmed = window.confirm("Are you sure you want to logout?");

    if (!confirmed) return;

    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    localStorage.removeItem("typemaster_current_user");

    window.dispatchEvent(new Event("authChanged"));
    navigate("/login", { replace: true });
  };

  // Reusable toggle
  const Toggle = ({ checked, onChange }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-12 shrink-0 rounded-full transition ${
        checked ? "bg-violet-600" : "bg-gray-700"
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
          checked ? "left-7" : "left-1"
        }`}
      />
    </button>
  );

  // Reusable setting row
  const SettingRow = ({
    title,
    description,
    checked,
    onChange,
  }) => (
    <div className="flex items-center justify-between gap-5 border-b border-white/5 py-5 last:border-0">
      <div>
        <h3 className="font-medium">{title}</h3>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>

      <Toggle checked={checked} onChange={onChange} />
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#09090f] text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-500" />
          <p className="text-gray-400">Loading your settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090f] text-white">
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

        {/* Header */}
        <section className="mb-10">
          <div className="mb-3 flex items-center gap-3">
            <SettingsIcon className="text-violet-400" size={25} />
            <p className="text-sm font-semibold text-violet-400">
              PREFERENCES
            </p>
          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            Account <span className="text-violet-400">Settings</span>
          </h1>

          <p className="mt-3 text-gray-400">
            Customize your TypeMaster experience and manage your account.
          </p>
        </section>

        {/* Success Message */}
        {message && (
          <div className="mb-7 flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
            <CheckCircle2 size={19} />
            {message}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-7 flex items-center justify-between gap-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <span>{error}</span>

            <button
              onClick={fetchSettings}
              className="shrink-0 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[250px_1fr]">

          {/* Sidebar */}
          <aside className="h-fit rounded-2xl border border-white/10 bg-[#151520] p-5">
            <h3 className="mb-4 text-xs font-semibold tracking-wider text-gray-500">
              SETTINGS MENU
            </h3>

            {[
              { name: "General", icon: SettingsIcon, href: "#general" },
              { name: "Notifications", icon: Bell, href: "#notifications" },
              { name: "Appearance", icon: Palette, href: "#appearance" },
              { name: "Privacy", icon: Shield, href: "#privacy" },
              { name: "Security", icon: Lock, href: "#security" },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <a
                  key={item.name}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-300 transition hover:bg-violet-500/10 hover:text-violet-400"
                >
                  <Icon size={18} />
                  <span className="text-sm">{item.name}</span>
                </a>
              );
            })}
          </aside>

          {/* Main Settings */}
          <div className="space-y-7">

            {/* General */}
            <section
              id="general"
              className="scroll-mt-24 rounded-2xl border border-white/10 bg-[#151520] p-6 md:p-8"
            >
              <div className="mb-6 flex items-center gap-3">
                <User className="text-violet-400" size={22} />
                <div>
                  <h2 className="text-xl font-bold">General Settings</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Manage your basic preferences.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-b border-white/5 py-5">
                <div>
                  <h3 className="font-medium">Profile Information</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Update your personal information.
                  </p>
                </div>

                <Link
                  to="/profile"
                  className="flex items-center gap-1 text-sm text-violet-400"
                >
                  Edit <ChevronRight size={16} />
                </Link>
              </div>

              <div className="flex items-center justify-between pt-5">
                <div>
                  <h3 className="font-medium">Account Email</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Manage your registered email address.
                  </p>
                </div>

                <Link
                  to="/profile"
                  className="flex items-center gap-1 text-sm text-violet-400"
                >
                  Manage <ChevronRight size={16} />
                </Link>
              </div>
            </section>

            {/* Notifications */}
            <section
              id="notifications"
              className="scroll-mt-24 rounded-2xl border border-white/10 bg-[#151520] p-6 md:p-8"
            >
              <div className="mb-2 flex items-center gap-3">
                <Bell className="text-violet-400" size={22} />
                <h2 className="text-xl font-bold">Notifications</h2>
              </div>

              <SettingRow
                title="Email Notifications"
                description="Receive important updates through email."
                checked={settings.emailNotifications}
                onChange={(value) =>
                  updateSetting("emailNotifications", value)
                }
              />

              <SettingRow
                title="Achievement Alerts"
                description="Get notified when you unlock achievements."
                checked={settings.achievementNotifications}
                onChange={(value) =>
                  updateSetting("achievementNotifications", value)
                }
              />

              <SettingRow
                title="Weekly Reports"
                description="Receive your weekly typing performance summary."
                checked={settings.weeklyReports}
                onChange={(value) =>
                  updateSetting("weeklyReports", value)
                }
              />
            </section>

            {/* Appearance */}
            <section
              id="appearance"
              className="scroll-mt-24 rounded-2xl border border-white/10 bg-[#151520] p-6 md:p-8"
            >
              <div className="mb-6 flex items-center gap-3">
                <Palette className="text-violet-400" size={22} />
                <div>
                  <h2 className="text-xl font-bold">Appearance</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Choose your preferred interface theme.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => updateSetting("theme", "dark")}
                  className={`rounded-xl border p-5 text-left transition ${
                    settings.theme === "dark"
                      ? "border-violet-500 bg-violet-500/10"
                      : "border-white/10 bg-[#09090f]"
                  }`}
                >
                  <Moon className="mb-4 text-violet-400" size={24} />
                  <h3 className="font-semibold">Dark Mode</h3>
                  <p className="mt-2 text-xs text-gray-500">
                    Dark interface for comfortable viewing.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => updateSetting("theme", "light")}
                  className={`rounded-xl border p-5 text-left transition ${
                    settings.theme === "light"
                      ? "border-violet-500 bg-violet-500/10"
                      : "border-white/10 bg-[#09090f]"
                  }`}
                >
                  <Sun className="mb-4 text-yellow-400" size={24} />
                  <h3 className="font-semibold">Light Mode</h3>
                  <p className="mt-2 text-xs text-gray-500">
                    Light interface for daytime use.
                  </p>
                </button>
              </div>

              <div className="mt-6">
                <div className="mb-2 flex items-center gap-2 text-gray-300">
                  <Volume2 size={18} className="text-violet-400" />
                  <span className="text-sm font-medium">Sound Preferences</span>
                </div>

                <SettingRow
                  title="Typing Sound Effects"
                  description="Play sound effects while completing typing exercises."
                  checked={settings.soundEffects}
                  onChange={(value) =>
                    updateSetting("soundEffects", value)
                  }
                />
              </div>
            </section>

            {/* Privacy */}
            <section
              id="privacy"
              className="scroll-mt-24 rounded-2xl border border-white/10 bg-[#151520] p-6 md:p-8"
            >
              <div className="mb-2 flex items-center gap-3">
                <Shield className="text-violet-400" size={22} />
                <h2 className="text-xl font-bold">Privacy Settings</h2>
              </div>

              <SettingRow
                title="Public Profile"
                description="Allow other users to view your profile."
                checked={settings.showProfile}
                onChange={(value) =>
                  updateSetting("showProfile", value)
                }
              />

              <SettingRow
                title="Leaderboard Visibility"
                description="Show your typing scores on the leaderboard."
                checked={settings.showLeaderboard}
                onChange={(value) =>
                  updateSetting("showLeaderboard", value)
                }
              />
            </section>

            {/* Security */}
            <section
              id="security"
              className="scroll-mt-24 rounded-2xl border border-white/10 bg-[#151520] p-6 md:p-8"
            >
              <div className="mb-6 flex items-center gap-3">
                <Lock className="text-violet-400" size={22} />
                <h2 className="text-xl font-bold">Security & Account</h2>
              </div>

              <div className="flex flex-col justify-between gap-4 border-b border-white/5 py-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-medium">Password</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Password management is not connected yet.
                  </p>
                </div>

                <button
                  type="button"
                  disabled
                  className="cursor-not-allowed rounded-lg bg-white/5 px-4 py-2 text-sm text-gray-500"
                >
                  Change Password
                </button>
              </div>

              <div className="flex flex-col justify-between gap-4 pt-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-medium">Logout</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Sign out from your TypeMaster account.
                  </p>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500/20"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </section>

            {/* Save Button */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <button
                onClick={fetchSettings}
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
              >
                <RefreshCw size={17} />
                Reset Changes
              </button>

              <button
                onClick={saveSettings}
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-7 py-3 font-semibold transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={18} />
                {saving ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Settings;
