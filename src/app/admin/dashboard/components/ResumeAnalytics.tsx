
"use client";

import {
  FileText,
  FileCheck,
  Clock,
  AlertTriangle,
  Target,
  TrendingUp,
} from "lucide-react";

export type ResumeStats = {
  totalResumes: number | null;
  analyzedResumes: number | null;
  pendingResumes: number | null;
  failedResumes: number | null;
  averageScore: number | null;
};

type ResumeAnalyticsProps = {
  stats: ResumeStats;
};

export default function ResumeAnalytics({
  stats,
}: ResumeAnalyticsProps) {
  const completionRate =
    stats.totalResumes != null &&
    stats.totalResumes > 0 &&
    stats.analyzedResumes != null
      ? Math.round(
          (stats.analyzedResumes / stats.totalResumes) * 100
        )
      : null;

  const metrics = [
    {
      title: "Total Resumes",
      value: stats.totalResumes,
      description: "Uploaded documents",
      icon: FileText,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      title: "Analyzed",
      value: stats.analyzedResumes,
      description: "Successfully processed",
      icon: FileCheck,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
    },
    {
      title: "Pending",
      value: stats.pendingResumes,
      description: "Waiting for analysis",
      icon: Clock,
      color: "text-amber-400",
      background: "bg-amber-500/10",
    },
    {
      title: "Failed",
      value: stats.failedResumes,
      description: "Unsuccessful analyses",
      icon: AlertTriangle,
      color: "text-red-400",
      background: "bg-red-500/10",
    },
  ];

  return (
    <section id="analyses" className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Target size={20} className="text-violet-400" />

          <h2 className="text-xl font-bold text-white">
            Resume Analytics
          </h2>
        </div>

        <p className="text-sm text-slate-500 mt-2">
          Monitor resume uploads and AI analysis performance.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.title}
              className="bg-[#111c30] border border-slate-800 rounded-2xl p-5 hover:border-slate-600 transition"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-400">
                    {metric.title}
                  </p>

                  <h3 className="text-3xl font-bold text-white mt-4 tabular-nums">
                    {metric.value == null
                      ? "—"
                      : metric.value.toLocaleString()}
                  </h3>
                </div>

                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${metric.background} ${metric.color}`}
                >
                  <Icon size={22} />
                </div>
              </div>

              <p className="text-xs text-slate-500 mt-4">
                {metric.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Analysis performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-[#111c30] border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-5">
            <div>
              <p className="text-sm text-slate-400">
                Analysis completion rate
              </p>

              <h3 className="text-3xl font-bold text-white mt-2">
                {completionRate == null
                  ? "—"
                  : `${completionRate}%`}
              </h3>
            </div>

            <TrendingUp
              size={24}
              className="text-emerald-400"
            />
          </div>

          <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full transition-all duration-500"
              style={{
                width: `${completionRate ?? 0}%`,
              }}
            />
          </div>

          <p className="text-xs text-slate-500 mt-3">
            Percentage of uploaded resumes successfully analyzed.
          </p>
        </div>

        <div className="bg-[#111c30] border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-slate-400">
                Average ATS Score
              </p>

              <h3 className="text-3xl font-bold text-white mt-2">
                {stats.averageScore == null
                  ? "—"
                  : `${stats.averageScore.toFixed(1)} / 100`}
              </h3>
            </div>

            <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center">
              <Target size={24} className="text-violet-400" />
            </div>
          </div>

          <p className="text-xs text-slate-500 mt-4">
            Average score across successfully analyzed resumes.
          </p>
        </div>
      </div>
    </section>
  );
}
