import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, DollarSign } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PaymentType } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";

interface RecentPaymentsProps {
  payments: PaymentType[];
}

export function RecentPayments({ payments }: RecentPaymentsProps) {
  return (
    <Card className="shadow-sm border border-slate-200/80 h-full flex flex-col">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
            Recent Payments
          </CardTitle>
          <p className="text-xs text-slate-500 mt-0.5">Latest client payments received</p>
        </div>
        <Link
          href="/payments"
          aria-label="View all payments"
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors group"
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </CardHeader>
      <CardContent className="flex-1">
        {payments.length === 0 ? (
          <div className="py-10 text-center text-slate-400 flex flex-col items-center justify-center h-full">
            <DollarSign className="h-8 w-8 text-slate-300 stroke-[1.5] mb-2" />
            <p className="text-sm font-semibold text-slate-700">No payments yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              Payments will appear here once clients settle invoices.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {payments.map((p) => {
              const clientName =
                typeof p.client === "object"
                  ? p.client?.fullName || p.client?.companyName
                  : "Client";
              const projectTitle =
                typeof p.project === "object" ? p.project?.title : "Project";

              return (
                <div
                  key={p._id}
                  className="py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 px-2.5 -mx-2.5 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900" title={clientName}>
                        {clientName}
                      </p>
                      <p className="truncate text-xs text-slate-500 mt-0.5" title={`${projectTitle} • ${formatDate(p.paymentDate)}`}>
                        {projectTitle} • {formatDate(p.paymentDate)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-emerald-700 tracking-tight">
                      +{formatCurrency(p.amount)}
                    </p>
                    <span className="inline-block text-[11px] font-semibold text-slate-500 bg-slate-100/90 px-2 py-0.5 rounded-md border border-slate-200/60 uppercase tracking-wider">
                      {p.paymentMethod}
                    </span>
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
