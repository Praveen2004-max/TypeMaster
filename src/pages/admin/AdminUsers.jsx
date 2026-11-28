
import { useEffect, useMemo, useState } from "react";

import {
  Users,
  UserCheck,
  UserX,
} from "lucide-react";

import {
  PageHeader,
  StatCard,
  Panel,
  SearchBox,
  StatusBadge,
  Table,
} from "../admin/AdminUI";

import { apiRequest } from "../../services/api";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // LOAD USERS FROM BACKEND
  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/admin/users");

      setUsers(response.users || []);
    } catch (err) {
      setError(err.message || "Unable to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // SEARCH USERS
  const filteredUsers = useMemo(() => {
    return users.filter((user) =>
      `${user.fullName} ${user.email}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [users, search]);

  // ACTIVATE / DEACTIVATE
  const toggleStatus = async (user) => {
    const newStatus = !user.isActive;

    try {
      const response = await apiRequest(
        `/admin/users/${user._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            isActive: newStatus,
          }),
        }
      );

      setUsers((current) =>
        current.map((item) =>
          item._id === user._id
            ? response.user
            : item
        )
      );
    } catch (err) {
      alert(err.message || "Unable to update user");
    }
  };

  // DELETE USER
  const deleteUser = async (user) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${user.fullName}?`
    );

    if (!confirmDelete) return;

    try {
      await apiRequest(`/admin/users/${user._id}`, {
        method: "DELETE",
      });

      setUsers((current) =>
        current.filter((item) => item._id !== user._id)
      );
    } catch (err) {
      alert(err.message || "Unable to delete user");
    }
  };

  // STATISTICS
  const activeCount = users.filter(
    (user) => user.isActive
  ).length;

  const inactiveCount = users.length - activeCount;

  return (
    <div className="space-y-8">

      <PageHeader
        title="Manage Users"
        description="View and manage registered TypeMaster users."
      />

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-3">

        <StatCard
          title="Total Users"
          value={users.length}
          icon={Users}
        />

        <StatCard
          title="Active Users"
          value={activeCount}
          icon={UserCheck}
        />

        <StatCard
          title="Inactive Users"
          value={inactiveCount}
          icon={UserX}
        />

      </div>

      {/* Users Table */}
      <Panel title="Registered Users">

        <div className="mb-5 max-w-sm">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search name or email..."
          />
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-400">
            Loading users...
          </div>
        ) : error ? (
          <div className="py-10 text-center">
            <p className="text-red-400">{error}</p>

            <button
              onClick={loadUsers}
              className="mt-4 rounded-lg bg-yellow-400 px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : (
          <Table
            headers={[
              "User",
              "Email",
              "Joined",
              "Status",
              "Actions",
            ]}
          >

            {filteredUsers.map((user) => (
              <tr key={user._id} className="text-gray-300">

                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">

                    {user.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={user.fullName}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-400/20 font-bold text-yellow-400">
                        {user.fullName?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                    )}

                    <p className="font-medium text-white">
                      {user.fullName}
                    </p>

                  </div>
                </td>

                <td className="px-4 py-4">
                  {user.email}
                </td>

                <td className="px-4 py-4">
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString("en-IN")
                    : "—"}
                </td>

                <td className="px-4 py-4">
                  <StatusBadge
                    status={user.isActive ? "Active" : "Inactive"}
                  />
                </td>

                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-3">

                    <button
                      onClick={() => toggleStatus(user)}
                      className="text-xs text-yellow-400 hover:text-yellow-400"
                    >
                      {user.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      onClick={() => deleteUser(user)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>

                  </div>
                </td>

              </tr>
            ))}

            {filteredUsers.length === 0 && (
              <tr>
                <td
                  colSpan="5"
                  className="px-4 py-10 text-center text-gray-500"
                >
                  {search
                    ? "No matching users found."
                    : "No registered users yet."}
                </td>
              </tr>
            )}

          </Table>
        )}

      </Panel>

      <p className="text-xs text-gray-500">
        User information and account status are managed through MongoDB.
      </p>

    </div>
  );
}

export default AdminUsers;
