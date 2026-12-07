"use client";

import * as React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

interface RevenueChartProps {
  data: { month: string; earnings: number }[];
}

export function RevenueChart({ data }: RevenueChartProps) {
  const [isMounted, setIsMounted] = React.useState(false);
  const [range, setRange] = React.useState<"3M" | "6M" | "ALL">("6M");

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const filteredData = React.useMemo(() => {
    if (!data || data.length === 0) return [];
    if (range === "3M") return data.slice(-3);
    if (range === "6M") return data.slice(-6);
    return data;
  }, [data, range]);

  if (!isMounted) {
    return (
      <Card className="h-[360px] flex items-center justify-center shadow-sm">
        <div className="h-48 w-full animate-pulse bg-slate-100/60 rounded-xl mx-6" />
      </Card>
    );
  }

  const hasData = filteredData && filteredData.length > 0 && filteredData.some((d) => d.earnings > 0);

  return (
    <Card className="h-[360px] flex flex-col shadow-sm border border-slate-200/80">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
              Revenue Overview
            </CardTitle>
            <p className="text-xs text-slate-400 mt-0.5">
              Cash flow performance from completed and milestone payments
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-slate-100/80 p-0.5 border border-slate-200/60">
            {(["3M", "6M", "ALL"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-2 py-0.5 text-[11px] font-semibold rounded-md transition-colors ${
                  range === r
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {r === "ALL" ? "All" : r}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pb-4 pt-2">
        {!hasData ? (
          <div className="flex h-full flex-col items-center justify-center text-center p-6 text-slate-400">
            <p className="text-sm font-semibold text-slate-600">No recorded revenue yet</p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              Recorded payments will dynamically plot your earnings trajectory here.
            </p>
          </div>
        ) : (
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={filteredData}
                margin={{ top: 12, right: 12, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#64748b", fontSize: 11, fontWeight: 500 }}
                  dy={6}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#64748b", fontSize: 11, fontWeight: 500 }}
                  tickFormatter={(val) =>
                    `$${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`
                  }
                />
                <Tooltip
                  formatter={(value: any) => [
                    formatCurrency(Number(value)),
                    "Revenue",
                  ]}
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#1e293b",
                    borderRadius: "10px",
                    color: "#ffffff",
                    fontSize: "12px",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.2)",
                    padding: "8px 12px",
                  }}
                  itemStyle={{ color: "#a5b4fc", fontWeight: 600 }}
                />
                <Area
                  type="monotone"
                  dataKey="earnings"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revenueGradient)"
                  activeDot={{
                    r: 6,
                    fill: "#4f46e5",
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
