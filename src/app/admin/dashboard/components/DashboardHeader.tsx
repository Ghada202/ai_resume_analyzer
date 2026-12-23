
"use client";

import { ShieldCheck, Database, Activity } from "lucide-react";

type DashboardHeaderProps = {
  title?: string;
  description?: string;
  adminName?: string;
  databaseConnected?: boolean;
};

export default function DashboardHeader({
  title = "Admin Dashboard",
  description = "Monitor users, resumes and platform activity.",
  adminName = "Administrator",
  databaseConnected = true,
}: DashboardHeaderProps) {
  const initials = adminName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-10">
      <div>
        <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold tracking-[0.2em] uppercase">
          <Activity size={15} />
          Platform Overview
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-white mt-3 tracking-tight">
          {title}
        </h1>

        <p className="text-slate-400 text-sm mt-2">
          {description}
        </p>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#111c30] border border-slate-800">
          <Database
            size={18}
            className={
              databaseConnected
                ? "text-emerald-400"
                : "text-red-400"
            }
          />

          <div>
            <p className="text-xs text-slate-400">
              Database Status
            </p>

            <p className="text-sm font-semibold text-white flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  databaseConnected
                    ? "bg-emerald-400"
                    : "bg-red-400"
                }`}
              />

              {databaseConnected ? "Connected" : "Disconnected"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 px-3 py-2 rounded-xl border border-slate-800 bg-[#111c30]">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-bold text-white">
            {initials || "A"}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-white">
              {adminName}
            </p>
            <p className="text-xs text-slate-500">
              Administrator
            </p>
          </div>

          <ShieldCheck size={18} className="text-blue-400" />
        </div>
      </div>
    </header>
  );
}
