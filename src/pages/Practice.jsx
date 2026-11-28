
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  Clock,
  BookOpen,
  ArrowRight,
  Keyboard,
  Target,
  Zap,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";

import { apiRequest } from "../services/api";

function Practice() {
  const [lessons, setLessons] = useState([]);

  const [search, setSearch] = useState("");
  const [activeLevel, setActiveLevel] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const levels = ["All", "Beginner", "Intermediate", "Advanced"];

  const levelColors = {
    Beginner: "text-emerald-400 bg-emerald-500/10",
    Intermediate: "text-yellow-400 bg-yellow-500/10",
    Advanced: "text-rose-400 bg-rose-500/10",
  };

  // Fetch published lessons from MongoDB
  const fetchLessons = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/lessons/published");

      const fetchedLessons =
        response.lessons ||
        response.data ||
        [];

      if (!Array.isArray(fetchedLessons)) {
        throw new Error("Invalid lessons response from server.");
      }

      setLessons(fetchedLessons);
    } catch (err) {
      setError(err.message || "Unable to load lessons.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLessons();
  }, []);

  // Filter lessons
  const filteredLessons = useMemo(() => {
    return lessons.filter((lesson) => {
      const matchesSearch = [
        lesson.title,
        lesson.category,
        lesson.text,
        lesson.level,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesLevel =
        activeLevel === "All" ||
        lesson.level === activeLevel;

      return matchesSearch && matchesLevel;
    });
  }, [lessons, search, activeLevel]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090f] text-white flex items-center justify-center">
        <div className="text-center">
          <Loader2
            size={45}
            className="mx-auto mb-4 animate-spin text-yellow-400"
          />

          <h2 className="text-xl font-semibold">
            Loading Lessons...
          </h2>

          <p className="mt-2 text-gray-400">
            Please wait while we fetch published lessons.
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-[#09090f] px-4 flex items-center justify-center text-white">
        <div className="w-full max-w-lg rounded-3xl border border-red-500/20 bg-[#151521] p-8 text-center">
          <XCircle
            size={45}
            className="mx-auto mb-4 text-red-400"
          />

          <h2 className="text-2xl font-bold">
            Unable to Load Lessons
          </h2>

          <p className="mt-3 text-gray-400">
            {error}
          </p>

          <button
            onClick={fetchLessons}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-600 px-6 py-3 font-medium hover:bg-yellow-500"
          >
            <RefreshCw size={18} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090f] px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-4 py-2 text-xs font-medium text-yellow-300">
            <Keyboard size={15} />
            TypeMaster Learning Center
          </div>

          <h1 className="text-3xl font-bold md:text-5xl">
            Improve Your{" "}
            <span className="text-yellow-400">
              Typing Skills
            </span>
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-gray-400">
            Choose a lesson, practice regularly and improve your typing
            speed and accuracy step by step.
          </p>
        </div>

        {/* Stats */}
        <div className="mb-10 grid gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-white/10 bg-[#151521] p-5">
            <BookOpen
              className="mb-3 text-yellow-400"
              size={23}
            />

            <p className="text-2xl font-bold">
              {lessons.length}
            </p>

            <p className="mt-1 text-sm text-gray-400">
              Available Lessons
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#151521] p-5">
            <Target
              className="mb-3 text-emerald-400"
              size={23}
            />

            <p className="text-2xl font-bold">
              Accuracy
            </p>

            <p className="mt-1 text-sm text-gray-400">
              Focus on correct typing
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#151521] p-5">
            <Zap
              className="mb-3 text-yellow-400"
              size={23}
            />

            <p className="text-2xl font-bold">
              Daily Practice
            </p>

            <p className="mt-1 text-sm text-gray-400">
              Build consistent habits
            </p>
          </div>

        </div>

        {/* Search and Filters */}
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex max-w-lg items-center gap-3 rounded-xl border border-white/10 bg-[#151521] px-4 py-3">
            <Search
              size={19}
              className="shrink-0 text-gray-500"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lessons..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {levels.map((level) => (
              <button
                key={level}
                onClick={() => setActiveLevel(level)}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  activeLevel === level
                    ? "bg-yellow-600 text-white"
                    : "border border-white/10 bg-[#151521] text-gray-400 hover:text-white"
                }`}
              >
                {level}
              </button>
            ))}
          </div>

        </div>

        {/* Lesson Cards */}
        {filteredLessons.length > 0 ? (

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

            {filteredLessons.map((lesson) => (

              <div
                key={lesson._id}
                className="group flex flex-col rounded-2xl border border-white/10 bg-[#151521] p-6 transition duration-300 hover:-translate-y-1 hover:border-yellow-500/40"
              >

                {/* Card Header */}
                <div className="mb-5 flex items-center justify-between">

                  <div className="rounded-xl bg-yellow-500/10 p-3 text-yellow-400">
                    <Keyboard size={22} />
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      levelColors[lesson.level] ||
                      "bg-gray-500/10 text-gray-400"
                    }`}
                  >
                    {lesson.level}
                  </span>

                </div>

                {/* Category */}
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-yellow-400">
                  {lesson.category || "Typing Practice"}
                </p>

                {/* Title */}
                <h2 className="text-xl font-bold text-white">
                  {lesson.title}
                </h2>

                {/* Description */}
                <p className="mt-3 min-h-[72px] line-clamp-3 text-sm leading-6 text-gray-400">
                  {lesson.text}
                </p>

                {/* Duration */}
                <div className="mt-5 flex items-center gap-2 text-xs text-gray-500">
                  <Clock size={15} />

                  {lesson.duration
                    ? `${lesson.duration} minutes`
                    : "Practice lesson"}
                </div>

                {/* Start Practice */}
                <Link
                  to="/typing-test"
                  state={{
                    paragraph: lesson.text,
                    lessonTitle: lesson.title,
                    lessonLevel: lesson.level,
                    lessonId: lesson._id,
                  }}
                  className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-yellow-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-yellow-500"
                >
                  Start Practice
                  <ArrowRight size={17} />
                </Link>

              </div>

            ))}

          </div>

        ) : (

          /* Empty State */
          <div className="rounded-2xl border border-white/10 bg-[#151521] px-5 py-16 text-center">

            <BookOpen
              size={35}
              className="mx-auto text-gray-500"
            />

            <h3 className="mt-4 text-lg font-semibold text-white">
              {lessons.length === 0
                ? "No Lessons Available"
                : "No Lessons Found"}
            </h3>

            <p className="mt-2 text-sm text-gray-400">
              {lessons.length === 0
                ? "Admin has not published any lessons yet. Please check back later."
                : "Try another search or select a different level."}
            </p>

            <button
              onClick={() => {
                setSearch("");
                setActiveLevel("All");
              }}
              className="mt-5 rounded-xl bg-yellow-600 px-5 py-3 text-sm text-white hover:bg-yellow-500"
            >
              Clear Filters
            </button>

          </div>

        )}

      </div>
    </div>
  );
}

export default Practice;
