
import { useEffect, useMemo, useState } from "react";
import { Keyboard, CheckCircle, Clock } from "lucide-react";

import {
  PageHeader,
  StatCard,
  Panel,
  SearchBox,
  StatusBadge,
  Table,
} from "../admin/AdminUI";

import { apiRequest } from "../../services/api";

function AdminTests() {
  const [tests, setTests] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/tests/admin/all");

      setTests(response.tests || []);
    } catch (err) {
      setError(err.message || "Unable to load test records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTests();
  }, []);

  const filtered = useMemo(() => {
    return tests.filter((test) => {
      const userName = test.user?.fullName || "";
      const mode = test.mode || "";

      return `${userName} ${mode}`
        .toLowerCase()
        .includes(search.toLowerCase());
    });
  }, [tests, search]);

  const completed = tests.filter(
    (test) => test.status === "Completed"
  ).length;

  const averageWpm = tests.length
    ? Math.round(
        tests.reduce((sum, test) => sum + test.wpm, 0) /
          tests.length
      )
    : 0;

  const deleteTest = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this test record?"
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/tests/admin/${id}`, {
        method: "DELETE",
      });

      setTests((current) =>
        current.filter((test) => test._id !== id)
      );
    } catch (err) {
      alert(err.message || "Unable to delete test");
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Typing Tests"
        description="Monitor typing test attempts and performance."
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard
          title="Total Tests"
          value={tests.length}
          icon={Keyboard}
        />

        <StatCard
          title="Completed Tests"
          value={completed}
          icon={CheckCircle}
        />

        <StatCard
          title="Average WPM"
          value={averageWpm}
          icon={Clock}
        />
      </div>

      <Panel title="All Test Attempts">
        <div className="mb-5 max-w-sm">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search user or test mode..."
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-gray-400">
            Loading test records...
          </p>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="mb-3 text-red-400">{error}</p>
            <button
              onClick={fetchTests}
              className="rounded-lg bg-yellow-400 px-4 py-2 text-sm text-white"
            >
              Retry
            </button>
          </div>
        ) : (
          <Table
            headers={[
              "Test ID",
              "User",
              "Mode",
              "WPM",
              "Accuracy",
              "Date",
              "Status",
              "Action",
            ]}
          >
            {filtered.map((test) => (
              <tr key={test._id} className="text-gray-300">
                <td className="px-4 py-4">
                  #{test._id.slice(-6)}
                </td>

                <td className="px-4 py-4 font-medium text-white">
                  {test.user?.fullName || "Deleted User"}
                </td>

                <td className="px-4 py-4">
                  {test.mode}
                </td>

                <td className="px-4 py-4">
                  {test.wpm}
                </td>

                <td className="px-4 py-4">
                  {test.accuracy}%
                </td>

                <td className="px-4 py-4">
                  {new Date(test.createdAt).toLocaleDateString()}
                </td>

                <td className="px-4 py-4">
                  <StatusBadge status={test.status} />
                </td>

                <td className="px-4 py-4">
                  <button
                    onClick={() => deleteTest(test._id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan="8"
                  className="px-4 py-8 text-center text-gray-500"
                >
                  No tests found.
                </td>
              </tr>
            )}
          </Table>
        )}
      </Panel>
    </div>
  );
}

export default AdminTests;
