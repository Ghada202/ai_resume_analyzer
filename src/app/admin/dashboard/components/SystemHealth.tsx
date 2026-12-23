
"use client";

import {
  Database,
  BrainCircuit,
  HardDrive,
  Server,
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  CircleHelp,
} from "lucide-react";

export type HealthStatus =
  | "operational"
  | "degraded"
  | "unavailable"
  | "unknown";

export type SystemHealthData = {
  database: HealthStatus;
  aiService: HealthStatus;
  storage: HealthStatus;
  backend: HealthStatus;
};

type SystemHealthProps = {
  health: SystemHealthData;
};

const statusConfig = {
  operational: {
    label: "Operational",
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
    icon: CheckCircle2,
  },
  degraded: {
    label: "Degraded",
    color: "text-amber-400",
    background: "bg-amber-500/10",
    icon: AlertTriangle,
  },
  unavailable: {
    label: "Unavailable",
    color: "text-red-400",
    background: "bg-red-500/10",
    icon: XCircle,
  },
  unknown: {
    label: "Not monitored",
    color: "text-slate-400",
    background: "bg-slate-500/10",
    icon: CircleHelp,
  },
};

export default function SystemHealth({
  health,
}: SystemHealthProps) {
  const services = [
    {
      name: "PostgreSQL Database",
      description: "Database connectivity and queries",
      icon: Database,
      status: health.database,
    },
    {
      name: "AI Analysis Service",
      description: "Resume analysis and AI processing",
      icon: BrainCircuit,
      status: health.aiService,
    },
    {
      name: "Resume Storage",
      description: "Resume document storage",
      icon: HardDrive,
      status: health.storage,
    },
    {
      name: "Backend API",
      description: "Application server availability",
      icon: Server,
      status: health.backend,
    },
  ];

  const operationalCount = services.filter(
    (service) => service.status === "operational"
  ).length;

  const hasUnknown = services.some(
    (service) => service.status === "unknown"
  );

  const hasUnavailable = services.some(
    (service) => service.status === "unavailable"
  );

  const hasDegraded = services.some(
    (service) => service.status === "degraded"
  );

  const overallStatus = hasUnavailable
    ? "Service unavailable"
    : hasDegraded
      ? "Degraded performance"
      : hasUnknown
        ? "Monitoring incomplete"
        : "All services operational";

  return (
    <section
      id="system"
      className="bg-[#111c30] border border-slate-800 rounded-2xl p-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
        <div>
          <div className="flex items-center gap-2">
            <Activity size={20} className="text-blue-400" />

            <h2 className="text-xl font-bold text-white">
              System Health
            </h2>
          </div>

          <p className="text-sm text-slate-500 mt-2">
            Monitor the availability of platform services.
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl bg-slate-800/70 border border-slate-700">
          <p className="text-xs text-slate-400">
            Services operational
          </p>

          <p className="text-lg font-bold text-white mt-1">
            {operationalCount} / {services.length}
          </p>
        </div>
      </div>

      {/* Overall status */}
      <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-900 border border-slate-800 mb-5">
        <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
          <Activity size={20} className="text-blue-400" />
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Overall system status
          </p>

          <p className="text-sm font-semibold text-white mt-1">
            {overallStatus}
          </p>
        </div>
      </div>

      {/* Services */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((service) => {
          const Icon = service.icon;
          const config = statusConfig[service.status];
          const StatusIcon = config.icon;

          return (
            <div
              key={service.name}
              className="flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-800 bg-slate-900/50 hover:border-slate-700 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 shrink-0 rounded-xl bg-slate-800 flex items-center justify-center">
                  <Icon size={21} className="text-slate-300" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">
                    {service.name}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    {service.description}
                  </p>
                </div>
              </div>

              <span
                className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium ${config.background} ${config.color}`}
              >
                <StatusIcon size={14} />
                {config.label}
              </span>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-slate-500 mt-5">
        Service statuses must be supplied by actual health checks.
        Unmonitored services are displayed as Not monitored.
      </p>
    </section>
  );
}
