
import { useEffect, useMemo, useState } from "react";
import { FileText, CheckCircle, FilePlus } from "lucide-react";

import {
  PageHeader,
  StatCard,
  Panel,
  SearchBox,
  StatusBadge,
} from "../admin/AdminUI";

import { apiRequest } from "../../services/api";

const emptyForm = {
  title: "",
  level: "Beginner",
  text: "",
  status: "Draft",
};

function AdminParagraphs() {
  const [paragraphs, setParagraphs] = useState([]);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch paragraphs
  const fetchParagraphs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/paragraphs");

      setParagraphs(response.paragraphs || []);
    } catch (err) {
      setError(err.message || "Unable to load paragraphs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParagraphs();
  }, []);

  // Search
  const filtered = useMemo(() => {
    return paragraphs.filter((p) =>
      `${p.title} ${p.level} ${p.text}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [paragraphs, search]);

  // Add form
  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  // Edit form
  const openEdit = (item) => {
    setEditingId(item._id);

    setForm({
      title: item.title,
      level: item.level,
      text: item.text,
      status: item.status,
    });

    setShowForm(true);
  };

  // Create / Update
  const saveParagraph = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.text.trim()) {
      alert("Please enter paragraph title and text.");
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
        response = await apiRequest(
          `/paragraphs/${editingId}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          }
        );

        setParagraphs((items) =>
          items.map((item) =>
            item._id === editingId
              ? response.paragraph
              : item
          )
        );
      } else {
        response = await apiRequest("/paragraphs", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setParagraphs((items) => [
          response.paragraph,
          ...items,
        ]);
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      setError(err.message || "Unable to save paragraph");
    } finally {
      setSaving(false);
    }
  };

  // Delete
  const deleteParagraph = async (id) => {
    if (!window.confirm("Delete this paragraph?")) {
      return;
    }

    try {
      await apiRequest(`/paragraphs/${id}`, {
        method: "DELETE",
      });

      setParagraphs((items) =>
        items.filter((item) => item._id !== id)
      );
    } catch (err) {
      alert(err.message || "Unable to delete paragraph");
    }
  };

  // Publish / Unpublish
  const toggleStatus = async (item) => {
    const newStatus =
      item.status === "Published" ? "Draft" : "Published";

    try {
      const response = await apiRequest(
        `/paragraphs/${item._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      setParagraphs((items) =>
        items.map((paragraph) =>
          paragraph._id === item._id
            ? response.paragraph
            : paragraph
        )
      );
    } catch (err) {
      alert(err.message || "Unable to update paragraph");
    }
  };

  const publishedCount = paragraphs.filter(
    (p) => p.status === "Published"
  ).length;

  const draftCount = paragraphs.length - publishedCount;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Manage Paragraphs"
        description="Create and organize typing practice paragraphs."
        action="Add Paragraph"
        onAction={openAdd}
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard
          title="Total Paragraphs"
          value={paragraphs.length}
          icon={FileText}
        />

        <StatCard
          title="Published"
          value={publishedCount}
          icon={CheckCircle}
        />

        <StatCard
          title="Drafts"
          value={draftCount}
          icon={FilePlus}
        />
      </div>

      <Panel title="Paragraph Library">
        <div className="mb-5 max-w-sm">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search paragraphs..."
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-gray-400">
            Loading paragraphs...
          </p>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="mb-3 text-red-400">{error}</p>

            <button
              onClick={fetchParagraphs}
              className="rounded-lg bg-yellow-400 px-4 py-2 text-sm text-white"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div
                key={item._id}
                className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-semibold text-white">
                        {item.title}
                      </h3>

                      <StatusBadge status={item.status} />

                      <span className="text-xs text-gray-500">
                        {item.level}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-7 text-gray-400">
                      {item.text}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                      {item.text.trim().split(/\s+/).length} words
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-3">
                    <button
                      onClick={() => openEdit(item)}
                      className="text-xs text-yellow-400"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => toggleStatus(item)}
                      className="text-xs text-emerald-400"
                    >
                      {item.status === "Published"
                        ? "Unpublish"
                        : "Publish"}
                    </button>

                    <button
                      onClick={() => deleteParagraph(item._id)}
                      className="text-xs text-red-400"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <p className="py-8 text-center text-sm text-gray-500">
                No paragraphs found.
              </p>
            )}
          </div>
        )}
      </Panel>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <form
            onSubmit={saveParagraph}
            className="w-full max-w-xl space-y-5 rounded-2xl border border-white/10 bg-[#171725] p-6"
          >
            <h2 className="text-xl font-bold text-white">
              {editingId ? "Edit Paragraph" : "Add Paragraph"}
            </h2>

            <input
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              placeholder="Paragraph title"
              required
              className="w-full rounded-xl border border-white/10 bg-[#0d0d17] p-3 text-white outline-none focus:border-yellow-400"
            />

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

            <textarea
              value={form.text}
              onChange={(e) =>
                setForm({ ...form, text: e.target.value })
              }
              placeholder="Write the typing paragraph..."
              required
              rows={6}
              className="w-full resize-y rounded-xl border border-white/10 bg-[#0d0d17] p-3 leading-7 text-white outline-none focus:border-yellow-400"
            />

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

            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-300"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-yellow-400 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Paragraph"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminParagraphs;
