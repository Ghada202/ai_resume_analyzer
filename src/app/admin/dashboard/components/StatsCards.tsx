
"use client";

import {
  Users,
  UserRound,
  ShieldCheck,
  FileCheck,
  TrendingUp,
} from "lucide-react";

type StatsCardsProps = {
  stats: {
    totalUsers: number;
    totalCandidates: number;
    totalAdmins: number;
    totalResumesAnalyzed?: number | null;
  };
};

export default function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      description: "All registered accounts",
      icon: Users,
      color: "text-blue-400",
      background: "bg-blue-500/10",
      border: "hover:border-blue-500/40",
    },
    {
      title: "Candidates",
      value: stats.totalCandidates,
      description: "Registered candidates",
      icon: UserRound,
      color: "text-violet-400",
      background: "bg-violet-500/10",
      border: "hover:border-violet-500/40",
    },
    {
      title: "Administrators",
      value: stats.totalAdmins,
      description: "Platform administrators",
      icon: ShieldCheck,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
      border: "hover:border-emerald-500/40",
    },
    {
      title: "Resumes Analyzed",
      value: stats.totalResumesAnalyzed ?? null,
      description:
        stats.totalResumesAnalyzed == null
          ? "Analysis data not connected"
          : "Total completed analyses",
      icon: FileCheck,
      color: "text-orange-400",
      background: "bg-orange-500/10",
      border: "hover:border-orange-500/40",
    },
  ];

  return (
    <section
      aria-label="Platform statistics"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10"
    >
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className={`group bg-[#111c30] border border-slate-800 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 ${card.border}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400">
                  {card.title}
                </p>

                <h3 className="text-3xl font-bold text-white mt-4 tabular-nums">
                  {card.value == null
                    ? "—"
                    : card.value.toLocaleString()}
                </h3>
              </div>

              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.background} ${card.color}`}
              >
                <Icon size={23} />
              </div>
            </div>

            <div className="flex items-center gap-2 mt-5">
              <TrendingUp
                size={14}
                className="text-slate-500"
              />

              <p className="text-xs text-slate-500">
                {card.description}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
