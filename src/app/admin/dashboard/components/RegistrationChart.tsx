
"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { CalendarDays, TrendingUp, Users } from "lucide-react";

export type RegistrationData = {
  date: string;
  label: string;
  count: number;
};

type RegistrationChartProps = {
  data: RegistrationData[];
};

export default function RegistrationChart({
  data,
}: RegistrationChartProps) {
  const [period, setPeriod] = useState<7 | 30>(7);

  const chartData = useMemo(() => {
    return data.slice(-period);
  }, [data, period]);

  const totalRegistrations = chartData.reduce(
    (total, item) => total + item.count,
    0
  );

  const hasRegistrations = totalRegistrations > 0;

  return (
    <section className="bg-[#111c30] border border-slate-800 rounded-2xl p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp size={19} className="text-blue-400" />

            <h2 className="text-lg font-semibold text-white">
              Registration Analytics
            </h2>
          </div>

          <p className="text-sm text-slate-500 mt-1">
            Track new user registrations over time
          </p>
        </div>

        {/* Period selector */}
        <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800">
          {[7, 30].map((days) => (
            <button
              key={days}
              onClick={() => setPeriod(days as 7 | 30)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition ${
                period === days
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {days} days
            </button>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
          <Users size={23} className="text-blue-400" />
        </div>

        <div>
          <p className="text-2xl font-bold text-white tabular-nums">
            {totalRegistrations.toLocaleString()}
          </p>

          <p className="text-xs text-slate-500">
            New registrations in the last {period} days
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="w-full h-[280px]">
        {hasRegistrations ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: -20,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient
                  id="registrationGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#3b82f6"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="#3b82f6"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#263449"
                strokeDasharray="4 4"
                vertical={false}
              />

              <XAxis
                dataKey="label"
                stroke="#64748b"
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                minTickGap={20}
              />

              <YAxis
                allowDecimals={false}
                stroke="#64748b"
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={40}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "#0c1424",
                  border: "1px solid #334155",
                  borderRadius: "12px",
                  color: "#fff",
                }}
                labelStyle={{
                  color: "#94a3b8",
                  marginBottom: "5px",
                }}
                formatter={(value) => [
                  `${value ?? 0} users`,
                  "Registrations",
                ]}
              />

              <Area
                type="monotone"
                dataKey="count"
                stroke="#3b82f6"
                strokeWidth={3}
                fill="url(#registrationGradient)"
                activeDot={{
                  r: 6,
                  fill: "#3b82f6",
                  stroke: "#fff",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <CalendarDays
              size={30}
              className="text-slate-600 mb-3"
            />

            <p className="text-sm text-slate-300 font-medium">
              No registrations in this period
            </p>

            <p className="text-xs text-slate-500 mt-2">
              Registration activity will appear here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
