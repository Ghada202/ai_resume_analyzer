
"use client";

import {
  Users,
  Mail,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";

export type RecentUser = {
  id: string;
  name: string | null;
  email: string;
  role: "ADMIN" | "CANDIDATE";
  createdAt: string;
};

type RecentUsersProps = {
  users?: RecentUser[] | null;
};

export default function RecentUsers({
  users = [],
}: RecentUsersProps) {
  // Safety check: always work with an array
  const safeUsers = Array.isArray(users) ? users : [];

  function getInitials(name: string | null, email: string) {
    const value = name?.trim() || email;

    return value
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  }

  return (
    <section
      id="recent-users"
      className="bg-[#111c30] border border-slate-800 rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Users size={19} className="text-blue-400" />

            <h2 className="text-lg font-semibold text-white">
              Recent Users
            </h2>
          </div>

          <p className="text-sm text-slate-500 mt-1">
            Latest registered accounts on your platform
          </p>
        </div>

        <span className="text-xs text-slate-400 bg-slate-800 px-3 py-2 rounded-lg">
          {safeUsers.length}{" "}
          {safeUsers.length === 1 ? "user" : "users"}
        </span>
      </div>

      {/* Content */}
      {safeUsers.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead>
              <tr className="text-xs text-slate-500 uppercase tracking-wider border-b border-slate-800">
                <th className="px-6 py-4 font-medium">User</th>
                <th className="px-6 py-4 font-medium">Email</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium">Registered</th>
              </tr>
            </thead>

            <tbody>
              {safeUsers.map((user) => {
                const isAdmin = user.role === "ADMIN";

                return (
                  <tr
                    key={user.id}
                    className="border-b border-slate-800/70 last:border-0 hover:bg-slate-800/30 transition"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${
                            isAdmin
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-blue-500/10 text-blue-400"
                          }`}
                        >
                          {getInitials(user.name, user.email)}
                        </div>

                        <div>
                          <p className="text-sm font-medium text-white">
                            {user.name || "Unnamed User"}
                          </p>

                          <p className="text-xs text-slate-500">
                            ID: {user.id.slice(0, 8)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Mail size={14} />
                        {user.email}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium ${
                          isAdmin
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-blue-500/10 text-blue-400"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <CalendarDays size={14} />
                        {user.createdAt}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center mb-4">
            <Users size={25} className="text-slate-500" />
          </div>

          <h3 className="text-white font-semibold">
            No users found
          </h3>

          <p className="text-sm text-slate-500 mt-2">
            Registered accounts will appear here.
          </p>
        </div>
      )}

      {/* Footer */}
      {safeUsers.length > 0 && (
        <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Showing the latest {safeUsers.length} registrations
          </p>

          <a
            href="#users"
            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition"
          >
            User management
            <ArrowUpRight size={14} />
          </a>
        </div>
      )}
    </section>
  );
}

