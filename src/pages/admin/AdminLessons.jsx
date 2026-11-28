
import { useEffect, useMemo, useState } from "react";
import { BookOpen, Eye, FileEdit } from "lucide-react";

import {
  PageHeader,
  StatCard,
  Panel,
  SearchBox,
  StatusBadge,
  Table,
} from "../admin/AdminUI";

import { apiRequest } from "../../services/api";

const emptyForm = {
  title: "",
  level: "Beginner",
  duration: "5 min",
  category: "General",
  text: "",
  status: "Draft",
};

function AdminLessons() {
  const [lessons, setLessons] = useState([]);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch all lessons
  const fetchLessons = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/lessons");

      setLessons(response.lessons || []);
    } catch (err) {
      setError(err.message || "Unable to load lessons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLessons();
  }, []);

  // Search lessons
  const filtered = useMemo(() => {
    return lessons.filter((lesson) =>
      `${lesson.title} ${lesson.level} ${lesson.category}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [lessons, search]);

  // Open add form
  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  // Open edit form
  const openEdit = (lesson) => {
    setEditingId(lesson._id);

    setForm({
      title: lesson.title,
      level: lesson.level,
      duration: lesson.duration,
      category: lesson.category || "General",
      text: lesson.text || "",
      status: lesson.status,
    });

    setShowForm(true);
  };

  // Create or update lesson
  const saveLesson = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.text.trim()) {
      alert("Please enter lesson title and typing text.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        title: form.title.trim(),
        text: form.text.trim(),
      };

      let response;

      if (editingId) {
        response = await apiRequest(`/lessons/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setLessons((current) =>
          current.map((lesson) =>
            lesson._id === editingId
              ? response.lesson
              : lesson
          )
        );
      } else {
        response = await apiRequest("/lessons", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setLessons((current) => [
          response.lesson,
          ...current,
        ]);
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      setError(err.message || "Unable to save lesson");
    } finally {
      setSaving(false);
    }
  };

  // Delete lesson
  const deleteLesson = async (id) => {
    if (!window.confirm("Are you sure you want to delete this lesson?")) {
      return;
    }

    try {
      await apiRequest(`/lessons/${id}`, {
        method: "DELETE",
      });

      setLessons((current) =>
        current.filter((lesson) => lesson._id !== id)
      );
    } catch (err) {
      alert(err.message || "Unable to delete lesson");
    }
  };

  // Publish / Unpublish
  const togglePublish = async (lesson) => {
    const newStatus =
      lesson.status === "Published" ? "Draft" : "Published";

    try {
      const response = await apiRequest(
        `/lessons/${lesson._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      setLessons((current) =>
        current.map((item) =>
          item._id === lesson._id
            ? response.lesson
            : item
        )
      );
    } catch (err) {
      alert(err.message || "Unable to update lesson status");
    }
  };

  const publishedCount = lessons.filter(
    (lesson) => lesson.status === "Published"
  ).length;

  const draftCount = lessons.length - publishedCount;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Manage Lessons"
        description="Create and publish lessons for your users."
        action="Add New Lesson"
        onAction={openAdd}
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard
          title="Total Lessons"
          value={lessons.length}
          icon={BookOpen}
        />

        <StatCard
          title="Published"
          value={publishedCount}
          icon={Eye}
        />

        <StatCard
          title="Drafts"
          value={draftCount}
          icon={FileEdit}
        />
      </div>

      <Panel title="Lessons Library">
        <div className="mb-5 max-w-sm">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search lessons..."
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-gray-400">
            Loading lessons...
          </p>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="mb-3 text-red-400">{error}</p>

            <button
              onClick={fetchLessons}
              className="rounded-lg bg-yellow-400 px-4 py-2 text-sm text-white"
            >
              Retry
            </button>
          </div>
        ) : (
          <Table
            headers={[
              "Lesson",
              "Level",
              "Category",
              "Duration",
              "Status",
              "Actions",
            ]}
          >
            {filtered.map((lesson) => (
              <tr key={lesson._id} className="text-gray-300">
                <td className="px-4 py-4">
                  <p className="font-medium text-white">
                    {lesson.title}
                  </p>

                  <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                    {lesson.text}
                  </p>
                </td>

                <td className="px-4 py-4">
                  {lesson.level}
                </td>

                <td className="px-4 py-4">
                  {lesson.category}
                </td>

                <td className="px-4 py-4">
                  {lesson.duration}
                </td>

                <td className="px-4 py-4">
                  <StatusBadge status={lesson.status} />
                </td>

                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => openEdit(lesson)}
                      className="text-xs text-yellow-400"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => togglePublish(lesson)}
                      className="text-xs text-emerald-400"
                    >
                      {lesson.status === "Published"
                        ? "Unpublish"
                        : "Publish"}
                    </button>

                    <button
                      onClick={() => deleteLesson(lesson._id)}
                      className="text-xs text-red-400"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan="6"
                  className="px-4 py-8 text-center text-gray-500"
                >
                  No lessons found.
                </td>
              </tr>
            )}
          </Table>
        )}
      </Panel>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <form
            onSubmit={saveLesson}
            className="w-full max-w-xl space-y-5 rounded-2xl border border-white/10 bg-[#171725] p-6"
          >
            <h2 className="text-xl font-bold text-white">
              {editingId ? "Edit Lesson" : "Create New Lesson"}
            </h2>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Lesson title
              </label>

              <input
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                required
                placeholder="Enter lesson title"
                className="w-full rounded-xl border border-white/10 bg-[#0d0d17] p-3 text-white outline-none focus:border-yellow-400"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Level
                </label>

                <select
                  value={form.level}
                  onChange={(e) =>
                    setForm({ ...form, level: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#0d0d17] p-3 text-white"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Duration
                </label>

                <input
                  value={form.duration}
                  onChange={(e) =>
                    setForm({ ...form, duration: e.target.value })
                  }
                  placeholder="10 min"
                  className="w-full rounded-xl border border-white/10 bg-[#0d0d17] p-3 text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Category
              </label>

              <input
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                placeholder="Keyboard Basics"
                className="w-full rounded-xl border border-white/10 bg-[#0d0d17] p-3 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Typing paragraph
              </label>

              <textarea
                value={form.text}
                onChange={(e) =>
                  setForm({ ...form, text: e.target.value })
                }
                required
                rows={5}
                placeholder="Enter the paragraph users will practice..."
                className="w-full resize-y rounded-xl border border-white/10 bg-[#0d0d17] p-3 leading-7 text-white outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Publication status
              </label>

              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
                className="w-full rounded-xl border border-white/10 bg-[#0d0d17] p-3 text-white"
              >
                <option>Draft</option>
                <option>Published</option>
              </select>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving}
                className="rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-300"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-yellow-400 px-5 py-3 text-sm font-semibold text-white hover:bg-yellow-400 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Lesson"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminLessons;
