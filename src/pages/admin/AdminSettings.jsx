
import { useEffect, useState } from "react";
import {
  Save,
  ShieldCheck,
  Bell,
  Palette,
  Globe,
} from "lucide-react";

import { PageHeader, Panel } from "../admin/AdminUI";
import { apiRequest } from "../../services/api";

const defaultSettings = {
  siteName: "TypeMaster",
  adminEmail: "admin@typemaster.com",
  emailNotifications: true,
  newUserAlerts: true,
  maintenanceMode: false,
  publicRegistration: true,
};

function AdminSettings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load settings from MongoDB
  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/admin/settings");

      setSettings({
        ...defaultSettings,
        ...response.settings,
      });
    } catch (err) {
      setError(err.message || "Unable to load settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const updateField = (key, value) => {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));

    setSuccess("");
  };

  // Save settings to MongoDB
  const saveSettings = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        siteName: settings.siteName,
        adminEmail: settings.adminEmail,
        emailNotifications: settings.emailNotifications,
        newUserAlerts: settings.newUserAlerts,
        maintenanceMode: settings.maintenanceMode,
        publicRegistration: settings.publicRegistration,
      };

      const response = await apiRequest("/admin/settings", {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      setSettings({
        ...defaultSettings,
        ...response.settings,
      });

      setSuccess("Admin settings saved successfully!");
    } catch (err) {
      setError(err.message || "Unable to save settings");
    } finally {
      setSaving(false);
    }
  };

  const Toggle = ({ label, description, field }) => (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 py-4 last:border-0">
      <div>
        <p className="text-sm font-medium text-white">
          {label}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={settings[field]}
        onClick={() =>
          updateField(field, !settings[field])
        }
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          settings[field] ? "bg-yellow-400" : "bg-gray-600"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            settings[field] ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );

  if (loading) {
    return (
      <div className="py-16 text-center text-gray-400">
        Loading admin settings...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin Settings"
        description="Configure your TypeMaster administration preferences."
      />

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
          <button
            onClick={fetchSettings}
            className="ml-3 underline"
          >
            Retry
          </button>
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
          {success}
        </div>
      )}

      <Panel title="General Settings">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-yellow-400/10 p-3 text-yellow-400">
            <Globe size={20} />
          </div>

          <div>
            <p className="font-medium text-white">
              Website Information
            </p>
            <p className="text-xs text-gray-500">
              Basic website configuration
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Website name
            </label>

            <input
              value={settings.siteName}
              onChange={(e) =>
                updateField("siteName", e.target.value)
              }
              className="w-full rounded-xl border border-white/10 bg-[#0d0d17] p-3 text-white outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Admin email
            </label>

            <input
              type="email"
              value={settings.adminEmail}
              onChange={(e) =>
                updateField("adminEmail", e.target.value)
              }
              className="w-full rounded-xl border border-white/10 bg-[#0d0d17] p-3 text-white outline-none focus:border-yellow-400"
            />
          </div>
        </div>
      </Panel>

      <Panel title="Notification Preferences">
        <div className="mb-3 flex items-center gap-3">
          <div className="rounded-xl bg-yellow-400/10 p-3 text-yellow-400">
            <Bell size={20} />
          </div>

          <div>
            <p className="font-medium text-white">
              Admin Notifications
            </p>
            <p className="text-xs text-gray-500">
              Choose which notifications you want to receive
            </p>
          </div>
        </div>

        <Toggle
          field="emailNotifications"
          label="Email notifications"
          description="Receive admin notifications by email."
        />

        <Toggle
          field="newUserAlerts"
          label="New user alerts"
          description="Get notified when a new user registers."
        />
      </Panel>

      <Panel title="Platform Preferences">
        <div className="mb-3 flex items-center gap-3">
          <div className="rounded-xl bg-yellow-400/10 p-3 text-yellow-400">
            <Palette size={20} />
          </div>

          <div>
            <p className="font-medium text-white">
              Website Controls
            </p>
            <p className="text-xs text-gray-500">
              Manage basic platform options
            </p>
          </div>
        </div>

        <Toggle
          field="publicRegistration"
          label="Public registration"
          description="Allow new users to create accounts."
        />

        <Toggle
          field="maintenanceMode"
          label="Maintenance mode"
          description="Saved as a platform setting; enforcement requires backend middleware."
        />
      </Panel>

      <Panel title="Security Information">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
            <ShieldCheck size={20} />
          </div>

          <div>
            <p className="font-medium text-white">
              Admin security
            </p>

            <p className="mt-1 text-sm leading-6 text-gray-400">
              Admin settings are protected by backend authentication
              and admin authorization.
            </p>
          </div>
        </div>
      </Panel>

      <div className="flex justify-end">
        <button
          onClick={saveSettings}
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 text-sm font-semibold text-white hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={18} />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
}

export default AdminSettings;
