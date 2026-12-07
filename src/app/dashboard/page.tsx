"use client";

import * as React from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import {
  Users,
  Briefcase,
  CheckCircle,
  Clock,
  DollarSign,
  Plus,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/StatCard";
import dynamic from "next/dynamic";

const RevenueChart = dynamic(
  () => import("@/components/dashboard/RevenueChart").then((m) => m.RevenueChart),
  { ssr: false, loading: () => <Skeleton className="h-[360px] w-full rounded-2xl" /> }
);
const StatusDistributionChart = dynamic(
  () => import("@/components/dashboard/StatusDistributionChart").then((m) => m.StatusDistributionChart),
  { ssr: false, loading: () => <Skeleton className="h-[360px] w-full rounded-2xl" /> }
);
import { UpcomingDeadlines } from "@/components/dashboard/UpcomingDeadlines";
import { RecentProjects } from "@/components/dashboard/RecentProjects";
import { RecentPayments } from "@/components/dashboard/RecentPayments";
import { DbStatusBanner } from "@/components/layout/DbStatusBanner";
import { DashboardStats } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { getCachedData, setCachedData } from "@/lib/cache";

const DASHBOARD_CACHE_KEY = "/api/dashboard";

export default function DashboardPage() {
  const cached = getCachedData<DashboardStats>(DASHBOARD_CACHE_KEY);
  const [data, setData] = React.useState<DashboardStats | null>(cached);
  const [isLoading, setIsLoading] = React.useState(!cached);
  const [error, setError] = React.useState<string | null>(null);

  const fetchDashboardStats = React.useCallback(async () => {
    if (!getCachedData<DashboardStats>(DASHBOARD_CACHE_KEY)) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const res = await fetch("/api/dashboard");
      const result = await res.json();
      if (result.success) {
        setData(result.data);
        setCachedData(DASHBOARD_CACHE_KEY, result.data);
      } else {
        setError(result.error || "Failed to load dashboard metrics");
      }
    } catch {
      setError(
        "Could not connect to the database. Make sure your MongoDB service is running and configured in .env.local."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="space-y-6"
      >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Business Overview
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Track projects, client activity, and income in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/clients">
            <Button variant="outline" size="sm" className="shadow-sm">
              <Users className="mr-1.5 h-3.5 w-3.5" />
              Clients
            </Button>
          </Link>
          <Link href="/projects">
            <Button size="sm" className="shadow-sm">
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              New Project
            </Button>
          </Link>
        </div>
      </div>

      <DbStatusBanner error={error} onRefresh={fetchDashboardStats} />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            title="Total Clients"
            value={data?.totalClients ?? 0}
            subtitle="Active and past clients"
            icon={Users}
            iconColor="text-indigo-600 bg-indigo-50/80 border-indigo-100"
            href="/clients"
          />
          <StatCard
            title="Active Projects"
            value={data?.activeProjects ?? 0}
            subtitle="In planning or progress"
            icon={Briefcase}
            iconColor="text-blue-600 bg-blue-50/80 border-blue-100"
            href="/projects?status=In%20Progress"
          />
          <StatCard
            title="Completed Projects"
            value={data?.completedProjects ?? 0}
            subtitle="Delivered successfully"
            icon={CheckCircle}
            iconColor="text-emerald-600 bg-emerald-50/80 border-emerald-100"
            href="/projects?status=Completed"
          />
          <StatCard
            title="Pending Invoices"
            value={formatCurrency(data?.pendingPayments ?? 0)}
            subtitle="Awaiting payment"
            icon={Clock}
            iconColor="text-amber-600 bg-amber-50/80 border-amber-100"
            href="/payments"
          />
          <StatCard
            title="Total Revenue"
            value={formatCurrency(data?.totalEarnings ?? 0)}
            subtitle="Received to date"
            icon={DollarSign}
            iconColor="text-emerald-600 bg-emerald-50/80 border-emerald-100"
            trend="Verified income"
            trendUp
            href="/reports"
          />
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-[360px] rounded-2xl lg:col-span-2" />
          <Skeleton className="h-[360px] rounded-2xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <RevenueChart data={data?.revenueOverview || []} />
          </div>
          <div>
            <StatusDistributionChart
              data={data?.projectStatusDistribution || []}
            />
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div>
            <UpcomingDeadlines deadlines={data?.upcomingDeadlines || []} />
          </div>
          <div>
            <RecentProjects projects={data?.recentProjects || []} />
          </div>
          <div>
            <RecentPayments payments={data?.recentPayments || []} />
          </div>
        </div>
      )}
      </motion.div>
    </MotionConfig>
  );
}
