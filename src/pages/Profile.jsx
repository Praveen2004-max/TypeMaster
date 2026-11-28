
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  User,
  Mail,
  Edit3,
  Save,
  X,
  Zap,
  Target,
  Trophy,
  Clock,
  CalendarDays,
  MapPin,
  Award,
} from "lucide-react";

import { apiRequest } from "../services/api";

function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    bio: "",
    location: "",
    profileImage: "",
    createdAt: null,
  });

  const [editData, setEditData] = useState({
    fullName: "",
    email: "",
    bio: "",
    location: "",
  });

  const [tests, setTests] = useState([]);

  // Load profile and typing history
  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const [profileResponse, testsResponse] = await Promise.all([
          apiRequest("/auth/profile"),
          apiRequest("/tests/my-tests"),
        ]);

        const user =
          profileResponse.user ||
          profileResponse.data ||
          profileResponse;

        const testList = Array.isArray(testsResponse)
          ? testsResponse
          : testsResponse.tests || testsResponse.data || [];

        const userData = {
          fullName: user.fullName || "",
          email: user.email || "",
          bio: user.bio || "Learning to type faster every day.",
          location: user.location || "India",
          profileImage: user.profileImage || "",
          createdAt: user.createdAt || null,
        };

        setProfile(userData);
        setEditData({
          fullName: userData.fullName,
          email: userData.email,
          bio: userData.bio,
          location: userData.location,
        });

        setTests(testList);
      } catch (err) {
        setError(err.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  // Calculate typing statistics
  const stats = useMemo(() => {
    if (!tests.length) {
      return {
        averageWpm: 0,
        accuracy: 0,
        totalTests: 0,
        practiceTime: 0,
        bestWpm: 0,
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

    const totalSeconds = tests.reduce(
      (sum, test) => sum + Number(test.duration || 0),
      0
    );

    return {
      averageWpm: Math.round(totalWpm / tests.length),
      accuracy: Math.round(totalAccuracy / tests.length),
      totalTests: tests.length,
      practiceTime: (totalSeconds / 3600).toFixed(1),
      bestWpm: Math.max(
        ...tests.map((test) => Number(test.wpm || 0))
      ),
    };
  }, [tests]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setEditData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save profile to MongoDB
  const handleSave = async (e) => {
    e.preventDefault();

    if (!editData.fullName.trim() || !editData.email.trim()) {
      setError("Name and email cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await apiRequest("/auth/profile", {
        method: "PUT",
        body: JSON.stringify({
          fullName: editData.fullName,
          email: editData.email,
          bio: editData.bio,
          location: editData.location,
        }),
      });

      const updatedUser =
        response.user || response.data || response;

      const updatedProfile = {
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        bio: updatedUser.bio || "",
        location: updatedUser.location || "",
        profileImage: updatedUser.profileImage || "",
        createdAt: updatedUser.createdAt || profile.createdAt,
      };

      setProfile(updatedProfile);
      setEditData({
        fullName: updatedProfile.fullName,
        email: updatedProfile.email,
        bio: updatedProfile.bio,
        location: updatedProfile.location,
      });

      // Update locally cached user information, if present.
      const cachedUser = localStorage.getItem(
        "typemaster_current_user"
      );

      if (cachedUser) {
        const parsedUser = JSON.parse(cachedUser);

        localStorage.setItem(
          "typemaster_current_user",
          JSON.stringify({
            ...parsedUser,
            ...updatedUser,
          })
        );
      }

      window.dispatchEvent(new Event("authChanged"));

      setIsEditing(false);
      setMessage(response.message || "Profile updated successfully!");
    } catch (err) {
      setError(err.message || "Profile update failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditData({
      fullName: profile.fullName,
      email: profile.email,
      bio: profile.bio,
      location: profile.location,
    });

    setIsEditing(false);
    setError("");
    setMessage("");
  };

  // Dynamic achievements
  const achievements = [
    {
      title: "First Test",
      description: "Completed your first typing test",
      icon: Trophy,
      color: "text-yellow-400",
      unlocked: stats.totalTests >= 1,
    },
    {
      title: "Speed Master",
      description: "Reached 50+ WPM",
      icon: Zap,
      color: "text-violet-400",
      unlocked: stats.bestWpm >= 50,
    },
    {
      title: "Accuracy Pro",
      description: "Achieved 95% accuracy",
      icon: Target,
      color: "text-green-400",
      unlocked: tests.some(
        (test) => Number(test.accuracy) >= 95
      ),
    },
  ];

  const statCards = [
    {
      title: "Average WPM",
      value: stats.averageWpm,
      icon: Zap,
      color: "text-violet-400",
    },
    {
      title: "Accuracy",
      value: `${stats.accuracy}%`,
      icon: Target,
      color: "text-green-400",
    },
    {
      title: "Tests Completed",
      value: stats.totalTests,
      icon: Trophy,
      color: "text-yellow-400",
    },
    {
      title: "Practice Time",
      value: `${stats.practiceTime} hrs`,
      icon: Clock,
      color: "text-blue-400",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090f] text-gray-400">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090f] text-white">
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-violet-400">
              YOUR ACCOUNT
            </p>

            <h1 className="text-3xl font-bold md:text-4xl">
              My <span className="text-violet-400">Profile</span>
            </h1>

            <p className="mt-2 text-gray-400">
              Manage your personal information and performance.
            </p>
          </div>

          {!isEditing && (
            <button
              onClick={() => {
                setEditData({
                  fullName: profile.fullName,
                  email: profile.email,
                  bio: profile.bio,
                  location: profile.location,
                });
                setIsEditing(true);
                setMessage("");
                setError("");
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-medium transition hover:bg-violet-700"
            >
              <Edit3 size={18} />
              Edit Profile
            </button>
          )}
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
            {message}
          </div>
        )}

        {/* Profile Card */}
        <section className="mb-8 rounded-3xl border border-white/10 bg-[#151520] p-7 md:p-10">
          <div className="flex flex-col items-center gap-7 md:flex-row">

            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-violet-500/30 bg-violet-500/15 text-4xl font-bold text-violet-300">
              {profile.profileImage ? (
                <img
                  src={profile.profileImage}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                profile.fullName.charAt(0).toUpperCase()
              )}
            </div>

            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold">
                {profile.fullName}
              </h2>

              <p className="mt-2 text-gray-400">
                {profile.email}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                {profile.bio}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-3 md:justify-start">
                <span className="rounded-full bg-violet-500/10 px-3 py-1.5 text-xs text-violet-400">
                  {stats.averageWpm >= 80
                    ? "Advanced Level"
                    : stats.averageWpm >= 40
                      ? "Intermediate Level"
                      : "Beginner Level"}
                </span>

                <span className="rounded-full bg-green-500/10 px-3 py-1.5 text-xs text-green-400">
                  Active Member
                </span>
              </div>
            </div>

            <div className="text-center">
              <Trophy
                size={27}
                className="mx-auto mb-2 text-yellow-400"
              />

              <h3 className="text-3xl font-bold text-violet-400">
                {stats.bestWpm}
              </h3>

              <p className="text-sm text-gray-500">
                Personal Best WPM
              </p>
            </div>
          </div>
        </section>

        {/* Edit Form */}
        {isEditing && (
          <section className="mb-8 rounded-2xl border border-violet-500/30 bg-[#151520] p-7">
            <h2 className="mb-6 text-xl font-bold">
              Edit Personal Information
            </h2>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Full Name
                  </label>

                  <input
                    name="fullName"
                    value={editData.fullName}
                    onChange={handleChange}
                    required
                    minLength={2}
                    maxLength={80}
                    className="w-full rounded-xl border border-white/10 bg-[#09090f] p-4 outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={editData.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#09090f] p-4 outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Location
                  </label>

                  <input
                    name="location"
                    value={editData.location}
                    onChange={handleChange}
                    maxLength={100}
                    className="w-full rounded-xl border border-white/10 bg-[#09090f] p-4 outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    About Me
                  </label>

                  <input
                    name="bio"
                    value={editData.bio}
                    onChange={handleChange}
                    maxLength={300}
                    className="w-full rounded-xl border border-white/10 bg-[#09090f] p-4 outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3 transition hover:bg-white/10"
                >
                  <X size={17} />
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Statistics */}
        <section className="mb-10">
          <h2 className="mb-6 text-2xl font-bold">
            Typing Statistics
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-white/10 bg-[#151520] p-6"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="text-sm text-gray-400">
                      {stat.title}
                    </span>

                    <Icon size={22} className={stat.color} />
                  </div>

                  <h3 className="text-3xl font-bold">
                    {stat.value}
                  </h3>
                </div>
              );
            })}
          </div>
        </section>

        {/* Achievements */}
        <section className="mb-10 rounded-2xl border border-white/10 bg-[#151520] p-7">
          <div className="mb-7 flex items-center justify-between">
            <h2 className="text-2xl font-bold">
              My Achievements
            </h2>

            <Award className="text-yellow-400" size={25} />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {achievements.map((achievement) => {
              const Icon = achievement.icon;

              return (
                <div
                  key={achievement.title}
                  className={`flex items-center gap-4 rounded-xl border p-5 ${
                    achievement.unlocked
                      ? "border-violet-500/20 bg-[#09090f]"
                      : "border-white/5 bg-[#09090f] opacity-50"
                  }`}
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/5">
                    <Icon
                      size={24}
                      className={achievement.color}
                    />
                  </div>

                  <div>
                    <h3 className="font-semibold">
                      {achievement.title}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      {achievement.description}
                    </p>

                    <p className={`mt-2 text-xs font-semibold ${
                      achievement.unlocked
                        ? "text-green-400"
                        : "text-gray-500"
                    }`}>
                      {achievement.unlocked ? "Unlocked" : "Locked"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Account Details */}
        <section className="rounded-2xl border border-white/10 bg-[#151520] p-7">
          <h2 className="mb-6 text-xl font-bold">
            Account Information
          </h2>

          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <Mail className="text-violet-400" />

              <div>
                <p className="text-xs text-gray-500">
                  Email Address
                </p>

                <p className="mt-1">{profile.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <MapPin className="text-violet-400" />

              <div>
                <p className="text-xs text-gray-500">
                  Location
                </p>

                <p className="mt-1">
                  {profile.location || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <CalendarDays className="text-violet-400" />

              <div>
                <p className="text-xs text-gray-500">
                  Membership
                </p>

                <p className="mt-1">
                  {profile.createdAt
                    ? `Member since ${new Date(
                        profile.createdAt
                      ).toLocaleDateString("en-IN", {
                        month: "long",
                        year: "numeric",
                      })}`
                    : "TypeMaster Member"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <User className="text-violet-400" />

              <div>
                <p className="text-xs text-gray-500">
                  Account Role
                </p>

                <p className="mt-1">User</p>
              </div>
            </div>
          </div>

          <Link
            to="/settings"
            className="mt-7 inline-flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300"
          >
            Manage Account Settings
            <Edit3 size={15} />
          </Link>
        </section>

      </main>
    </div>
  );
}

export default Profile;
