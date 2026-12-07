import * as React from "react";
import Link from "next/link";
import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColor?: string;
  trend?: string;
  trendUp?: boolean;
  href?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = "text-indigo-600 bg-indigo-50 border-indigo-100",
  trend,
  trendUp,
  href,
}: StatCardProps) {
  const cardContent = (
    <Card className="hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 shadow-sm border border-slate-200/80 group h-full">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <div
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-xl border shadow-sm group-hover:scale-105 transition-transform duration-200",
              iconColor
            )}
          >
            <Icon className="h-[18px] w-[18px]" />
          </div>
        </div>

        <div className="mt-3">
          <p className="text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          {(subtitle || trend) && (
            <div className="mt-1 flex items-center gap-2">
              {trend && (
                <span
                  className={cn(
                    "text-[11px] font-semibold px-2 py-0.5 rounded-md",
                    trendUp
                      ? "text-emerald-700 bg-emerald-50 border border-emerald-200/60"
                      : "text-slate-600 bg-slate-50 border border-slate-200/60"
                  )}
                >
                  {trend}
                </span>
              )}
              {subtitle && (
                <span className="text-xs text-slate-400 font-medium">{subtitle}</span>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-2xl">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
