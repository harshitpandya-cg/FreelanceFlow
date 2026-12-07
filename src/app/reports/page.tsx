"use client";

import * as React from "react";
import {
  BarChart3,
  DollarSign,
  TrendingUp,
  Clock,
  Filter,
  Calendar,
  Briefcase,
  Users,
  RefreshCw,
  Download,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { DbStatusBanner } from "@/components/layout/DbStatusBanner";
import { formatCurrency } from "@/lib/utils";
import { getCachedData, setCachedData } from "@/lib/cache";

interface ReportData {
  totalEarnings: number;
  outstandingPayments: number;
  monthlyRevenue: { month: string; amount: number }[];
  clientEarnings: { name: string; earnings: number; count: number }[];
  projectStatusDistribution: { name: string; value: number }[];
  totalProjectsCount: number;
  totalPaymentsCount: number;
}

const STATUS_COLORS: Record<string, string> = {
  Planning: "#f59e0b",
  "In Progress": "#3b82f6",
  "On Hold": "#a855f7",
  Completed: "#10b981",
  Cancelled: "#f43f5e",
};

const REPORTS_CACHE_KEY = "/api/reports?";

export default function ReportsPage() {
  const initialCached = getCachedData<ReportData>(REPORTS_CACHE_KEY);
  const [data, setData] = React.useState<ReportData | null>(initialCached);
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [isLoading, setIsLoading] = React.useState(!initialCached);
  const [error, setError] = React.useState<string | null>(null);

  const fetchReportData = React.useCallback(async () => {
    const params = new URLSearchParams();
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);
    if (statusFilter && statusFilter !== "all") {
      params.append("status", statusFilter);
    }

    const url = `/api/reports?${params.toString()}`;
    if (!getCachedData<ReportData>(url)) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const res = await fetch(url);
      const json = await res.json();
      if (json.success) {
        setData(json.data);
        setCachedData(url, json.data);
      } else {
        setError(json.error || "Failed to load report analytics");
      }
    } catch {
      setError("Failed to fetch reports from database");
    } finally {
      setIsLoading(false);
    }
  }, [startDate, endDate, statusFilter]);

  React.useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  const handleQuickPreset = (preset: "all" | "30" | "90" | "year") => {
    const today = new Date();
    if (preset === "all") {
      setStartDate("");
      setEndDate("");
    } else if (preset === "30") {
      const d = new Date();
      d.setDate(today.getDate() - 30);
      setStartDate(d.toISOString().split("T")[0]);
      setEndDate(today.toISOString().split("T")[0]);
    } else if (preset === "90") {
      const d = new Date();
      d.setDate(today.getDate() - 90);
      setStartDate(d.toISOString().split("T")[0]);
      setEndDate(today.toISOString().split("T")[0]);
    } else if (preset === "year") {
      const d = new Date(today.getFullYear(), 0, 1);
      setStartDate(d.toISOString().split("T")[0]);
      setEndDate(today.toISOString().split("T")[0]);
    }
  };

  const handleExportCsv = () => {
    if (!data) return;
    const rows: string[] = [
      "Section,Label,Value,Count",
      `Summary,Total Earnings,${data.totalEarnings},${data.totalPaymentsCount}`,
      `Summary,Outstanding Payments,${data.outstandingPayments},${data.totalProjectsCount}`,
      ...data.monthlyRevenue.map((m) => `Monthly Revenue,"${m.month}",${m.amount},`),
      ...data.clientEarnings.map((c) => `Client Earnings,"${c.name}",${c.earnings},${c.count}`),
      ...data.projectStatusDistribution.map((s) => `Project Status,"${s.name}",${s.value},`),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `freelanceflow-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Reports & Analytics
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Review your revenue trends, project delivery metrics, and client earnings.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchReportData}
          disabled={isLoading}
          className="shadow-sm"
        >
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          Refresh Reports
        </Button>
      </div>

      <DbStatusBanner error={error} onRefresh={fetchReportData} />

      <Card className="shadow-sm border border-slate-200/80 rounded-2xl">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                Date Range:
              </span>
              <Input
                type="date"
                aria-label="Start date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-36 text-xs h-9"
              />
              <span className="text-xs text-slate-500 font-medium">to</span>
              <Input
                type="date"
                aria-label="End date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-36 text-xs h-9"
              />

              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <Select
                  aria-label="Filter reports by project status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-36 text-xs h-9"
                >
                  <option value="all">All Statuses</option>
                  <option value="Planning">Planning</option>
                  <option value="In Progress">In Progress</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Completed">Completed</option>
                </Select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportCsv}
                  disabled={!data}
                  className="h-9 gap-1.5 text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                variant={!startDate && !endDate ? "secondary" : "ghost"}
                size="sm"
                className="h-8 text-xs px-2.5 rounded-lg"
                onClick={() => handleQuickPreset("all")}
              >
                All Time
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs px-2.5 rounded-lg"
                onClick={() => handleQuickPreset("30")}
              >
                Last 30 Days
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs px-2.5 rounded-lg"
                onClick={() => handleQuickPreset("90")}
              >
                Last 90 Days
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs px-2.5 rounded-lg"
                onClick={() => handleQuickPreset("year")}
              >
                This Year
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="shadow-sm border border-slate-200/80 rounded-2xl hover:border-slate-300 transition-colors">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Total Earnings
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm">
                  <DollarSign className="h-[18px] w-[18px]" aria-hidden="true" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-2">
                {formatCurrency(data?.totalEarnings || 0)}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                {data?.totalPaymentsCount || 0} recorded payments
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-amber-100 bg-amber-50/15 rounded-2xl hover:border-amber-200 transition-colors">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Outstanding Balance
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-100 shadow-sm">
                  <Clock className="h-[18px] w-[18px]" aria-hidden="true" />
                </div>
              </div>
              <p className="text-2xl font-bold text-amber-700 mt-2">
                {formatCurrency(data?.outstandingPayments || 0)}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-medium">Pending collection</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-slate-200/80 rounded-2xl hover:border-slate-300 transition-colors">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Total Projects
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-sm">
                  <Briefcase className="h-[18px] w-[18px]" aria-hidden="true" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-2">
                {data?.totalProjectsCount || 0}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-medium">Active & historical</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-slate-200/80 rounded-2xl hover:border-slate-300 transition-colors">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Paying Clients
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-sm">
                  <Users className="h-[18px] w-[18px]" aria-hidden="true" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-2">
                {data?.clientEarnings?.length || 0}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-medium">Active accounts</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-sm border border-slate-200/80 rounded-2xl flex flex-col">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
              Monthly Revenue Distribution
            </CardTitle>
            <p className="text-xs text-slate-400">
              Actual collected payment receipts aggregated by month
            </p>
          </CardHeader>
          <CardContent className="flex-1 pb-4 pt-2">
            {isLoading ? (
              <Skeleton className="h-64 w-full rounded-xl" />
            ) : !data?.monthlyRevenue || data.monthlyRevenue.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center text-slate-400 text-center">
                <p className="text-sm font-semibold text-slate-600">No revenue data for this filter selection.</p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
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
                      tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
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
                    />
                    <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-slate-200/80 rounded-2xl flex flex-col">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
              Project Status Distribution
            </CardTitle>
            <p className="text-xs text-slate-400">Breakdown of active contracts</p>
          </CardHeader>
          <CardContent className="flex-1 pb-4 flex flex-col justify-between">
            {isLoading ? (
              <Skeleton className="h-64 w-full rounded-xl" />
            ) : !data?.projectStatusDistribution ||
              data.projectStatusDistribution.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center text-slate-400 text-center">
                <p className="text-sm font-semibold text-slate-600">No project status data available.</p>
              </div>
            ) : (
              <>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip
                        formatter={(val: any, name: any) => [
                          `${val} Project${Number(val) > 1 ? "s" : ""}`,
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
                        data={data.projectStatusDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={72}
                        paddingAngle={4}
                        dataKey="value"
                        stroke="#ffffff"
                        strokeWidth={2}
                      >
                        {data.projectStatusDistribution.map((entry, idx) => (
                          <Cell
                            key={`c-${idx}`}
                            fill={STATUS_COLORS[entry.name] || "#94a3b8"}
                          />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-100">
                  {data.projectStatusDistribution.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: STATUS_COLORS[item.name] || "#94a3b8",
                        }}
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
      </div>

      <Card className="shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden">
        <CardHeader className="pb-3 bg-slate-50/40 border-b border-slate-100">
          <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
            Client-Wise Earnings Breakdown
          </CardTitle>
          <p className="text-xs text-slate-400">
            Revenue volume and percentage share by client account
          </p>
        </CardHeader>
        <CardContent className="pt-3">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-10 rounded-xl" />
              ))}
            </div>
          ) : !data?.clientEarnings || data.clientEarnings.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              <p className="text-sm font-semibold text-slate-600">No client earnings recorded yet</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.clientEarnings.map((client) => {
                const total = data.totalEarnings || 1;
                const percentage = Math.round((client.earnings / total) * 100);

                const handleExportCsv = () => {
    if (!data) return;
    const rows: string[] = [
      "Section,Label,Value,Count",
      `Summary,Total Earnings,${data.totalEarnings},${data.totalPaymentsCount}`,
      `Summary,Outstanding Payments,${data.outstandingPayments},${data.totalProjectsCount}`,
      ...data.monthlyRevenue.map((m) => `Monthly Revenue,"${m.month}",${m.amount},`),
      ...data.clientEarnings.map((c) => `Client Earnings,"${c.name}",${c.earnings},${c.count}`),
      ...data.projectStatusDistribution.map((s) => `Project Status,"${s.name}",${s.value},`),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `freelanceflow-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
                  <div
                    key={client.name}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 px-2 -mx-2 rounded-xl transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {client.name}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 font-medium">
                        {client.count} recorded payment{client.count > 1 ? "s" : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 sm:w-72">
                      <div className="flex-1 space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                          <span>Revenue Share</span>
                          <span className="text-slate-800">{percentage}%</span>
                        </div>
                        <Progress value={percentage} className="h-1.5" />
                      </div>

                      <div className="text-right w-24">
                        <span className="text-sm font-bold text-slate-900">
                          {formatCurrency(client.earnings)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
