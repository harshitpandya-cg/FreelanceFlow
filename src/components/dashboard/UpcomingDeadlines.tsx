import * as React from "react";
import Link from "next/link";
import { Calendar, ArrowUpRight, Clock } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatDate, getStatusBadgeVariant } from "@/lib/utils";

interface UpcomingDeadlinesProps {
  deadlines: {
    _id: string;
    title: string;
    deadline?: string;
    status: string;
    clientName?: string;
  }[];
}

export function UpcomingDeadlines({ deadlines }: UpcomingDeadlinesProps) {
  return (
    <Card className="shadow-sm border border-slate-200/80 h-full flex flex-col">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
            Upcoming Deadlines
          </CardTitle>
          <p className="text-xs text-slate-500 mt-0.5">Projects due in the coming days</p>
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
        {deadlines.length === 0 ? (
          <div className="py-10 text-center text-slate-400 flex flex-col items-center justify-center h-full">
            <Clock className="h-8 w-8 text-slate-300 stroke-[1.5] mb-2" />
            <p className="text-sm font-semibold text-slate-700">No upcoming deadlines</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              You are all caught up on scheduled deliverables.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {deadlines.map((item) => {
              const badgeStyle = getStatusBadgeVariant(item.status);
              return (
                <div
                  key={item._id}
                  className="py-3.5 space-y-1.5 group hover:bg-slate-50/80 px-2.5 -mx-2.5 rounded-xl transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/projects/${item._id}`}
                      title={item.title}
                      aria-label={`View project details for ${item.title}`}
                      className="truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors block flex-1 min-w-0"
                    >
                      {item.title}
                    </Link>
                    <span
                      className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${badgeStyle.dot}`} aria-hidden="true" />
                      {item.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 font-medium truncate max-w-[150px]">
                      {item.clientName}
                    </span>
                    <div className="flex items-center gap-1 font-medium text-slate-600 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200/60 shadow-sm shrink-0">
                      <Calendar className="h-3 w-3 text-slate-400" aria-hidden="true" />
                      <span>{formatDate(item.deadline)}</span>
                    </div>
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
