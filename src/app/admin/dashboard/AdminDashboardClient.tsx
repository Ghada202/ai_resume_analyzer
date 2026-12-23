
"use client";

import DashboardHeader from "../dashboard/components/DashboardHeader";
import DashboardSidebar from "../dashboard/components/DashboardSidebar";

import StatsCards from "./components/StatsCards";
import RecentUsers from "./components/RecentUsers";
import RegistrationChart from "./components/RegistrationChart";
import ResumeAnalytics from "./components/ResumeAnalytics";
import SystemHealth from "./components/SystemHealth";

import type { RegistrationData } from "./components/RegistrationChart";
import type { ResumeStats } from "./components/ResumeAnalytics";
import type { SystemHealthData } from "./components/SystemHealth";

import UserManagement from "./UserManagement";

import {
  Activity,
  BrainCircuit,
  ShieldCheck,
} from "lucide-react";

// ===============================
// TYPES
// ===============================

type User = {
  id: string;
  name: string | null;
  email: string;
  role: "ADMIN" | "CANDIDATE";
  createdAt: string;
};

type Props = {
  stats: {
    totalUsers: number;
    totalCandidates: number;
    totalAdmins: number;
  };

  users?: User[];

  registrationData?: RegistrationData[];

  resumeStats?: ResumeStats;

  systemHealth?: SystemHealthData;

  adminName?: string;
};

// ===============================
// DEFAULT VALUES
// ===============================

const emptyResumeStats: ResumeStats = {
  totalResumes: null,
  analyzedResumes: null,
  pendingResumes: null,
  failedResumes: null,
  averageScore: null,
};

const unknownSystemHealth: SystemHealthData = {
  database: "unknown",
  aiService: "unknown",
  storage: "unknown",
  backend: "unknown",
};

// ===============================
// ADMIN DASHBOARD
// ===============================

export default function AdminDashboardClient({
  stats,
  users = [],
  registrationData = [],
  resumeStats = emptyResumeStats,
  systemHealth = unknownSystemHealth,
  adminName = "Administrator",
}: Props) {
  const safeUsers = Array.isArray(users) ? users : [];

  const safeRegistrationData = Array.isArray(registrationData)
    ? registrationData
    : [];

  // ===============================
  // RENDER
  // ===============================

  return (
    <div className="min-h-screen bg-[#080d19] text-white">

      {/* SIDEBAR */}
      <DashboardSidebar adminName={adminName} />

      {/* MAIN CONTENT */}
      <main className="min-h-screen lg:ml-72 p-5 sm:p-8 lg:p-10 pt-20 lg:pt-10">

        <div className="max-w-7xl mx-auto space-y-10">

          {/* HEADER */}
          <DashboardHeader
            title="Admin Dashboard"
            description="Monitor users, resumes, AI analytics and platform performance."
            adminName={adminName}
            databaseConnected={
              systemHealth.database === "operational"
            }
          />

          {/* WELCOME SECTION */}
          <section className="relative overflow-hidden rounded-2xl border border-blue-500/20 bg-gradient-to-r from-blue-600/15 via-[#111c30] to-violet-600/10 p-6 sm:p-8">

            <div className="absolute -right-10 -top-16 w-64 h-64 bg-blue-500/10 blur-3xl rounded-full" />

            <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">

              <div>
                <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-widest">
                  <ShieldCheck size={15} />
                  Administrator Workspace
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold mt-3">
                  Welcome back, {adminName}
                </h2>

                <p className="text-sm text-slate-400 mt-2 max-w-xl">
                  Manage your AI Resume Analyzer platform,
                  monitor candidate activity and track
                  resume analysis performance.
                </p>
              </div>

              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                <BrainCircuit
                  size={30}
                  className="text-blue-400"
                />
              </div>

            </div>
          </section>

          {/* PLATFORM STATISTICS */}
          <section id="overview">

            <div className="flex items-center gap-2 mb-5">
              <Activity size={20} className="text-blue-400" />

              <h2 className="text-xl font-bold">
                Platform Overview
              </h2>
            </div>

            <StatsCards
              stats={{
                ...stats,
                totalResumesAnalyzed:
                  resumeStats.analyzedResumes,
              }}
            />

          </section>

          {/* REGISTRATION ANALYTICS */}
          <section id="registration-analytics">

            <RegistrationChart
              data={safeRegistrationData}
            />

          </section>

          {/* RECENT USERS */}
          <section id="recent-users">

            <RecentUsers
              users={safeUsers}
            />

          </section>

          {/* USER MANAGEMENT */}
          <section
            id="users"
            className="scroll-mt-8 space-y-5"
          >

            <div>
              <h2 className="text-xl font-bold">
                User Management
              </h2>

              <p className="text-sm text-slate-500 mt-2">
                Manage registered users and administrator accounts.
              </p>
            </div>

            <UserManagement />

          </section>

          {/* RESUME ANALYTICS */}
          <section id="resume-analytics">
            <ResumeAnalytics
              stats={resumeStats}
            />
          </section>

          {/* AI ANALYTICS */}
          <section
            id="ai-analytics"
            className="scroll-mt-8 bg-[#111c30] border border-slate-800 rounded-2xl p-6"
          >

            <div className="flex items-center gap-3 mb-5">

              <div className="w-11 h-11 rounded-xl bg-violet-500/10 flex items-center justify-center">
                <BrainCircuit
                  size={23}
                  className="text-violet-400"
                />
              </div>

              <div>
                <h2 className="text-lg font-bold">
                  AI Performance
                </h2>

                <p className="text-xs text-slate-500 mt-1">
                  AI resume processing and analysis services
                </p>
              </div>

            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">

              <p className="text-sm text-slate-300">
                AI performance metrics will be available
                when the analysis service provides usage,
                processing time and error statistics.
              </p>

              <span className="inline-flex mt-4 text-xs px-3 py-2 rounded-lg bg-amber-500/10 text-amber-400">
                Awaiting AI metrics integration
              </span>

            </div>

          </section>

          {/* SYSTEM HEALTH */}
          <section id="system">
            <SystemHealth
              health={systemHealth}
            />
          </section>

          {/* FOOTER */}
          <footer className="border-t border-slate-800 pt-6 pb-4">

            <div className="flex flex-col sm:flex-row justify-between gap-3 text-xs text-slate-500">

              <p>
                AI Resume Analyzer · Administration Panel
              </p>

              <p>
                Secure platform management
              </p>

            </div>

          </footer>

        </div>
      </main>
    </div>
  );
}
