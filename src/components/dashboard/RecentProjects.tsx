import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Briefcase } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ProjectType } from "@/types";
import { formatCurrency, getStatusBadgeVariant } from "@/lib/utils";

interface RecentProjectsProps {
  projects: ProjectType[];
}

export function RecentProjects({ projects }: RecentProjectsProps) {
  return (
    <Card className="shadow-sm border border-slate-200/80 h-full flex flex-col">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
            Recent Projects
          </CardTitle>
          <p className="text-xs text-slate-500 mt-0.5">Latest project activity</p>
        </div>
        <Link
          href="/projects"
          aria-label="View all projects"
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors group"
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </CardHeader>
      <CardContent className="flex-1">
        {projects.length === 0 ? (
          <div className="py-10 text-center text-slate-400 flex flex-col items-center justify-center h-full">
            <Briefcase className="h-8 w-8 text-slate-300 stroke-[1.5] mb-2" />
            <p className="text-sm font-semibold text-slate-700">No projects yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              Create your first project to start tracking deliverables and budgets.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {projects.map((proj) => {
              const badgeStyle = getStatusBadgeVariant(proj.status);
              const clientName =
                typeof proj.client === "object"
                  ? proj.client?.fullName || proj.client?.companyName
                  : "Client";

              return (
                <div
                  key={proj._id}
                  className="py-3.5 space-y-2 group hover:bg-slate-50/80 px-2.5 -mx-2.5 rounded-xl transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/projects/${proj._id}`}
                        title={proj.title}
                        aria-label={`View project details for ${proj.title}`}
                        className="truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors block"
                      >
                        {proj.title}
                      </Link>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-slate-500 font-medium truncate max-w-[140px]">
                          {clientName}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">•</span>
                        <span className="text-xs font-semibold text-slate-700">
                          {formatCurrency(proj.budget)}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${badgeStyle.dot}`} aria-hidden="true" />
                      {proj.status}
                    </span>
                  </div>

                  <div className="space-y-1 pt-0.5">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                      <span>Progress</span>
                      <span className="font-semibold text-slate-700">{proj.progress}%</span>
                    </div>
                    <Progress
                      value={proj.progress}
                      className="h-1.5"
                      aria-label={`${proj.title} progress: ${proj.progress}%`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
