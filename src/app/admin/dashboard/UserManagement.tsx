
"use client";

import { useCallback, useEffect, useState } from "react";

type Role = "ADMIN" | "CANDIDATE";

type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
};

type NewUser = {
  name: string;
  email: string;
  password: string;
  role: Role;
};

export default function UserManagement() {
  // STATES
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("ALL");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newUser, setNewUser] = useState<NewUser>({
    name: "",
    email: "",
    password: "",
    role: "CANDIDATE",
  });

  // FETCH USERS
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        search,
        role,
        page: String(page),
      });

      const response = await fetch(
        `/api/admin/users?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load users.");
      }

      setUsers(data.users || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [search, role, page]);

  // AUTOMATIC FETCH
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchUsers]);

  // CREATE USER
  async function createUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newUser.name.trim(),
          email: newUser.email.trim().toLowerCase(),
          password: newUser.password,
          role: newUser.role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create user.");
      }

      setNewUser({
        name: "",
        email: "",
        password: "",
        role: "CANDIDATE",
      });

      setShowCreateModal(false);

      if (page !== 1) {
        setPage(1);
      } else {
        await fetchUsers();
      }

      alert("User created successfully.");
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Creation failed."
      );
    } finally {
      setSaving(false);
    }
  }

  // UPDATE USER
  async function saveUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!editingUser) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/users/${editingUser.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: editingUser.name.trim(),
            email: editingUser.email.trim().toLowerCase(),
            role: editingUser.role,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update user.");
      }

      setEditingUser(null);
      await fetchUsers();

      alert("User updated successfully.");
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Update failed."
      );
    } finally {
      setSaving(false);
    }
  }

  // DELETE USER
  async function deleteUser(user: User) {
    const confirmed = window.confirm(
      `Permanently delete ${user.name} (${user.email})? This action cannot be undone.`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/users/${user.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete user.");
      }

      if (users.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchUsers();
      }

      alert("User deleted successfully.");
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Delete failed."
      );
    } finally {
      setSaving(false);
    }
  }

  // STYLES
  const inputClass =
    "w-full bg-[#0b1322] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-blue-500 transition";

  const buttonClass =
    "px-5 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed";

  // RENDER
  return (
    <section
      id="users"
      className="bg-[#111c30] border border-slate-800 rounded-2xl overflow-hidden"
    >
      {/* HEADER */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-white">
              User Management
            </h3>

            <p className="text-sm text-slate-400 mt-1">
              Create, view, edit and manage platform accounts.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-4">
            <span className="text-sm text-slate-400">
              {total} registered accounts
            </span>

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className={`${buttonClass} bg-blue-600 hover:bg-blue-500 text-white`}
            >
              + Add User
            </button>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name or email..."
            className={`${inputClass} flex-1`}
          />

          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            className={`${inputClass} sm:w-48`}
          >
            <option value="ALL">All roles</option>
            <option value="ADMIN">Administrators</option>
            <option value="CANDIDATE">Candidates</option>
          </select>

          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className={`${buttonClass} border border-slate-700 hover:bg-slate-800 text-white`}
          >
            Refresh
          </button>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="m-5 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* USERS TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[750px]">
          <thead className="bg-[#0b1322] text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Registered</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr>
                <td
                  colSpan={4}
                  className="text-center py-12 text-slate-400"
                >
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="text-center py-12 text-slate-500"
                >
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-slate-800/30 transition"
                >
                  {/* USER */}
                  <td className="px-6 py-4">
                    <p className="font-medium text-sm text-white">
                      {user.name}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      {user.email}
                    </p>
                  </td>

                  {/* ROLE */}
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        user.role === "ADMIN"
                          ? "bg-purple-500/10 text-purple-400"
                          : "bg-blue-500/10 text-blue-400"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>

                  {/* REGISTERED */}
                  <td className="px-6 py-4 text-sm text-slate-400">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : "N/A"}
                  </td>

                  {/* ACTIONS */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setEditingUser({ ...user })}
                        disabled={saving}
                        className="text-blue-400 hover:text-blue-300 text-sm font-medium disabled:opacity-50"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteUser(user)}
                        disabled={saving}
                        className="text-red-400 hover:text-red-300 text-sm font-medium disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 p-5 border-t border-slate-800">
        <p className="text-sm text-slate-500">
          Page {page} of {Math.max(totalPages, 1)} · {total} users
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
            className={`${buttonClass} border border-slate-700 text-white hover:bg-slate-800`}
          >
            Previous
          </button>

          <button
            type="button"
            disabled={
              page >= totalPages || loading || totalPages === 0
            }
            onClick={() => setPage((current) => current + 1)}
            className={`${buttonClass} border border-slate-700 text-white hover:bg-slate-800`}
          >
            Next
          </button>
        </div>
      </div>

      {/* CREATE USER MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#111c30] border border-slate-700 rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold text-white">
                  Add New User
                </h3>

                <p className="text-sm text-slate-400 mt-1">
                  Create a new platform account.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                disabled={saving}
                className="text-slate-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={createUser} className="space-y-4">
              {/* NAME */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Full Name
                </label>

                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter full name"
                  className={inputClass}
                />
              </div>

              {/* EMAIL */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      email: e.target.value,
                    })
                  }
                  placeholder="example@email.com"
                  className={inputClass}
                />
              </div>

              {/* PASSWORD */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Password
                </label>

                <input
                  type="password"
                  required
                  minLength={8}
                  maxLength={72}
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      password: e.target.value,
                    })
                  }
                  placeholder="Minimum 8 characters"
                  className={inputClass}
                />
              </div>

              {/* ROLE */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  User Role
                </label>

                <select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      role: e.target.value as Role,
                    })
                  }
                  className={inputClass}
                >
                  <option value="CANDIDATE">Candidate</option>
                  <option value="ADMIN">Administrator</option>
                </select>
              </div>

              {/* BUTTONS */}
              <div className="flex justify-end gap-3 pt-5">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={saving}
                  className={`${buttonClass} border border-slate-700 text-slate-300 hover:bg-slate-800`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className={`${buttonClass} bg-blue-600 hover:bg-blue-500 text-white`}
                >
                  {saving ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#111c30] border border-slate-700 rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold text-white">
                  Edit User
                </h3>

                <p className="text-sm text-slate-400 mt-1">
                  Update account information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingUser(null)}
                disabled={saving}
                className="text-slate-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={saveUser} className="space-y-4">
              {/* NAME */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Full Name
                </label>

                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={editingUser.name}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      name: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              {/* EMAIL */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  required
                  value={editingUser.email}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      email: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              {/* ROLE */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  User Role
                </label>

                <select
                  value={editingUser.role}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      role: e.target.value as Role,
                    })
                  }
                  className={inputClass}
                >
                  <option value="CANDIDATE">Candidate</option>
                  <option value="ADMIN">Administrator</option>
                </select>
              </div>

              {/* BUTTONS */}
              <div className="flex justify-end gap-3 pt-5">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  disabled={saving}
                  className={`${buttonClass} border border-slate-700 text-slate-300 hover:bg-slate-800`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className={`${buttonClass} bg-blue-600 hover:bg-blue-500 text-white`}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
