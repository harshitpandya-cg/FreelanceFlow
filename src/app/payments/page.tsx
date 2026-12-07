"use client";

import * as React from "react";
import Link from "next/link";
import {
  CreditCard,
  Plus,
  DollarSign,
  Clock,
  CheckCircle2,
  Calendar,
  Building,
  Edit2,
  Trash2,
  ArrowUpRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";
import { PaymentFormModal } from "@/components/payments/PaymentFormModal";
import { DbStatusBanner } from "@/components/layout/DbStatusBanner";
import { PaymentType, ProjectType } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getCachedData, setCachedData, invalidateCache } from "@/lib/cache";

const PAYMENTS_CACHE_KEY = "/api/payments";
const PROJECTS_CACHE_KEY = "/api/projects?";
const PAGE_SIZE = 10;

export default function PaymentsPage() {
  const cachedPayments = getCachedData<PaymentType[]>(PAYMENTS_CACHE_KEY);
  const cachedProjects = getCachedData<ProjectType[]>(PROJECTS_CACHE_KEY);
  const [payments, setPayments] = React.useState<PaymentType[]>(cachedPayments || []);
  const [projects, setProjects] = React.useState<ProjectType[]>(cachedProjects || []);
  const [dateRange, setDateRange] = React.useState<"all" | "30d" | "90d" | "year">("all");
  const [methodFilter, setMethodFilter] = React.useState("");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(!cachedPayments);
  const [error, setError] = React.useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [paymentToEdit, setPaymentToEdit] = React.useState<PaymentType | null>(null);
  const [paymentToDelete, setPaymentToDelete] = React.useState<PaymentType | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const filteredPayments = React.useMemo(() => {
    const now = new Date();
    return payments.filter((p) => {
      if (methodFilter && p.paymentMethod !== methodFilter) return false;
      if (dateRange === "all") return true;
      const d = new Date(p.paymentDate);
      if (dateRange === "30d") {
        const cutoff = new Date();
        cutoff.setDate(now.getDate() - 30);
        return d >= cutoff;
      }
      if (dateRange === "90d") {
        const cutoff = new Date();
        cutoff.setDate(now.getDate() - 90);
        return d >= cutoff;
      }
      if (dateRange === "year") {
        return d.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [payments, dateRange, methodFilter]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [dateRange, methodFilter]);

  const paginatedPayments = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredPayments.slice(start, start + PAGE_SIZE);
  }, [filteredPayments, currentPage]);

  const fetchPaymentsAndProjects = React.useCallback(async () => {
    if (!getCachedData<PaymentType[]>(PAYMENTS_CACHE_KEY)) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const [paymentsRes, projectsRes] = await Promise.all([
        fetch("/api/payments"),
        fetch("/api/projects"),
      ]);

      const [paymentsData, projectsData] = await Promise.all([
        paymentsRes.json(),
        projectsRes.json(),
      ]);

      if (paymentsData.success) {
        setPayments(paymentsData.data);
        setCachedData(PAYMENTS_CACHE_KEY, paymentsData.data);
      }
      if (projectsData.success) {
        setProjects(projectsData.data);
        setCachedData(PROJECTS_CACHE_KEY, projectsData.data);
      }
    } catch {
      setError("Failed to load payments from database");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchPaymentsAndProjects();
  }, [fetchPaymentsAndProjects]);

  const totalReceived = payments.reduce((acc, p) => acc + (p.amount || 0), 0);
  const totalBudgets = projects.reduce((acc, p) => acc + (p.budget || 0), 0);
  const outstandingBalance = Math.max(0, totalBudgets - totalReceived);

  const handleDeletePayment = async () => {
    if (!paymentToDelete) return;
    setIsDeleting(true);
    const deletedId = paymentToDelete._id;
    try {
      const res = await fetch(`/api/payments/${deletedId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Payment record deleted successfully");
        setPayments((prev) => prev.filter((p) => p._id !== deletedId));
        setPaymentToDelete(null);
        invalidateCache();
        fetchPaymentsAndProjects();
      } else {
        toast.error(data.error || "Failed to delete payment record");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete payment record");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Payments
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Record client payments, track invoices, and monitor cash flow.
          </p>
        </div>

        {!isLoading && payments.length > 0 && (
          <Button
            onClick={() => {
              setPaymentToEdit(null);
              setIsFormOpen(true);
            }}
            className="shadow-sm"
          >
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Record Payment
          </Button>
        )}
      </div>

      <DbStatusBanner error={error} onRefresh={fetchPaymentsAndProjects} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="shadow-sm border border-slate-200/80 rounded-2xl">
          <CardContent className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Invoiced Budget
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatCurrency(totalBudgets)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-medium">
              Across {projects.length} projects
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-emerald-100 bg-emerald-50/20 rounded-2xl">
          <CardContent className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Total Received
            </p>
            <p className="mt-2 text-2xl font-bold text-emerald-700">
              {formatCurrency(totalReceived)}
            </p>
            <p className="mt-1 text-xs text-emerald-700 font-medium">
              Received to date
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-amber-100 bg-amber-50/20 rounded-2xl">
          <CardContent className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              Pending Balance
            </p>
            <p className="mt-2 text-2xl font-bold text-amber-700">
              {formatCurrency(outstandingBalance)}
            </p>
            <p className="mt-1 text-xs text-amber-700 font-medium">
              Awaiting client payment
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5">
        <Select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value as any)}
          aria-label="Filter payments by date range"
          className="w-40 bg-white text-xs h-9"
        >
          <option value="all">All Time</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
          <option value="year">This Year</option>
        </Select>
        <Select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          aria-label="Filter payments by method"
          className="w-40 bg-white text-xs h-9"
        >
          <option value="">All Methods</option>
          <option value="Bank Transfer">Bank Transfer</option>
          <option value="Credit Card">Credit Card</option>
          <option value="PayPal">PayPal</option>
          <option value="Stripe">Stripe</option>
          <option value="Cash">Cash</option>
          <option value="Crypto">Crypto</option>
          <option value="Other">Other</option>
        </Select>
      </div>

      <Card className="shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 rounded-xl" />
            ))}
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CreditCard className="mx-auto h-10 w-10 text-slate-300 stroke-[1.5]" />
            <h3 className="mt-3 text-sm font-bold text-slate-800">
              No payments recorded yet
            </h3>
            <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
              Start recording client payments as you achieve project milestones.
            </p>
            <div className="mt-4">
              <Button
                size="sm"
                onClick={() => {
                  setPaymentToEdit(null);
                  setIsFormOpen(true);
                }}
              >
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Record First Payment
              </Button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Project</th>
                  <th className="py-3.5 px-4">Method</th>
                  <th className="py-3.5 px-4">Notes</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedPayments.map((p) => {
                  const clientName =
                    typeof p.client === "object"
                      ? p.client?.fullName || p.client?.companyName
                      : "Client";
                  const clientId =
                    typeof p.client === "object" ? p.client?._id : p.client;

                  const projectTitle =
                    typeof p.project === "object"
                      ? p.project?.title
                      : "Project";
                  const projectId =
                    typeof p.project === "object" ? p.project?._id : p.project;

                  return (
                    <tr
                      key={p._id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-slate-600 font-semibold whitespace-nowrap">
                        {formatDate(p.paymentDate)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {clientId ? (
                          <Link
                            href={`/clients/${clientId}`}
                            className="hover:text-indigo-600 transition-colors"
                          >
                            {clientName}
                          </Link>
                        ) : (
                          clientName
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {projectId ? (
                          <Link
                            href={`/projects/${projectId}`}
                            className="hover:text-indigo-600 transition-colors truncate block max-w-xs"
                          >
                            {projectTitle}
                          </Link>
                        ) : (
                          projectTitle
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200/60 uppercase tracking-wider">
                          {p.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 italic max-w-xs truncate">
                        {p.notes || "—"}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-emerald-700 whitespace-nowrap text-sm">
                        +{formatCurrency(p.amount)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentToEdit(p);
                              setIsFormOpen(true);
                            }}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-md transition-colors"
                            title="Edit payment"
                            aria-label={`Edit payment of ${formatCurrency(p.amount)}`}
                          >
                            <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPaymentToDelete(p)}
                            className="p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded-md transition-colors"
                            title="Delete payment"
                            aria-label={`Delete payment of ${formatCurrency(p.amount)}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {!isLoading && (
        <Pagination
          currentPage={currentPage}
          totalItems={filteredPayments.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      )}

      <PaymentFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setPaymentToEdit(null);
        }}
        onSuccess={() => {
          invalidateCache();
          fetchPaymentsAndProjects();
        }}
        paymentToEdit={paymentToEdit}
      />

      <ConfirmDialog
        isOpen={Boolean(paymentToDelete)}
        onClose={() => setPaymentToDelete(null)}
        onConfirm={handleDeletePayment}
        isLoading={isDeleting}
        title="Delete Payment Record?"
        description="Are you sure you want to delete this recorded payment? This will update project balance totals."
      />
    </div>
  );
}
