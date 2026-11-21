"use client";

import * as React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface StatusDistributionChartProps {
  data: { name: string; value: number }[];
}

const COLORS: Record<string, string> = {
  Planning: "#f59e0b", 
  "In Progress": "#3b82f6", 
  "On Hold": "#a855f7", 
  Completed: "#10b981", 
  Cancelled: "#f43f5e", 
};

export function StatusDistributionChart({
  data,
}: StatusDistributionChartProps) {
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <Card className="h-[360px] flex items-center justify-center shadow-sm">
        <div className="h-48 w-full animate-pulse bg-slate-100/60 rounded-xl mx-6" />
      </Card>
    );
  }

  const total = data.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <Card className="h-[360px] flex flex-col shadow-sm border border-slate-200/80">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
              Project Status
            </CardTitle>
            <p className="text-xs text-slate-400 mt-0.5">Workflow distribution</p>
          </div>
          <span className="text-xs text-slate-500 font-semibold bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200/60 shadow-sm">
            {total} Total
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pb-4 flex flex-col justify-between">
        {data.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center p-6 text-slate-400">
            <p className="text-sm font-semibold text-slate-600">No project data</p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              Create your first project to visualize stage distribution.
            </p>
          </div>
        ) : (
          <>
            <div className="h-[180px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    formatter={(value: any, name: any) => [
                      `${value} Project${Number(value) > 1 ? "s" : ""}`,
                      name,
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
                  />
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {data.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[entry.name] || "#94a3b8"}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold text-slate-900 leading-none">
                  {total}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mt-0.5">
                  Projects
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-100">
              {data.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: COLORS[item.name] || "#94a3b8" }}
                  />
                  <span className="truncate text-xs text-slate-600 font-medium">
                    {item.name}:
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
