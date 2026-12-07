"use client";

import * as React from "react";
import Link from "next/link";
import {
  PackageCheck,
  Plus,
  Search,
  ExternalLink,
  Pencil,
  Trash2,
  MessageSquare,
  Calendar,
  Briefcase,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";
import { DeliverableFormModal } from "@/components/deliverables/DeliverableFormModal";
import { DeliverableType, DeliverableStatus } from "@/types";
import { formatDate, getStatusBadgeVariant } from "@/lib/utils";
import { getCachedData, setCachedData, invalidateCache } from "@/lib/cache";

const CACHE_KEY = "/api/deliverables";
const PAGE_SIZE = 9;

export default function DeliverablesPage() {
  const cached = getCachedData<DeliverableType[]>(CACHE_KEY);
  const [deliverables, setDeliverables] = React.useState<DeliverableType[]>(cached || []);
  const [isLoading, setIsLoading] = React.useState(!cached);
  const [error, setError] = React.useState<string | null>(null);

  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("");
  const [currentPage, setCurrentPage] = React.useState(1);

  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [deliverableToEdit, setDeliverableToEdit] = React.useState<DeliverableType | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const fetchDeliverables = React.useCallback(async () => {
    if (!getCachedData<DeliverableType[]>(CACHE_KEY)) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const res = await fetch("/api/deliverables");
      const result = await res.json();
      if (result.success) {
        setDeliverables(result.data || []);
        setCachedData(CACHE_KEY, result.data || []);
      } else {
        setError(result.error || "Failed to load deliverables");
      }
    } catch {
      setError("Could not connect to the database.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchDeliverables();
  }, [fetchDeliverables]);

  const filteredDeliverables = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return deliverables.filter((d) => {
      const projTitle =
        typeof d.project === "object" && d.project ? d.project.title.toLowerCase() : "";
      const matchesSearch =
        !q ||
        d.title.toLowerCase().includes(q) ||
        (d.description || "").toLowerCase().includes(q) ||
        projTitle.includes(q);
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [deliverables, search, statusFilter]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const paginatedDeliverables = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredDeliverables.slice(start, start + PAGE_SIZE);
  }, [filteredDeliverables, currentPage]);

  const counts = React.useMemo(() => {
    const c: Record<DeliverableStatus, number> = {
      Pending: 0,
      Submitted: 0,
      Approved: 0,
      "Revision Required": 0,
    };
    deliverables.forEach((d) => {
      if (c[d.status] !== undefined) c[d.status] += 1;
    });
    return c;
  }, [deliverables]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/deliverables/${deleteId}`, { method: "DELETE" });
      const result = await res.json();
      if (result.success) {
        toast.success("Deliverable deleted");
        invalidateCache("/api/deliverables");
        invalidateCache("/api/dashboard");
        fetchDeliverables();
      } else {
        toast.error(result.error || "Failed to delete deliverable");
      }
    } catch {
      toast.error("Network error while deleting deliverable");
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Deliverables</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track client handoffs, submission links, review statuses, and feedback.
          </p>
        </div>
        <Button
          onClick={() => {
            setDeliverableToEdit(null);
            setIsModalOpen(true);
          }}
          className="gap-2 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Deliverable</span>
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border-slate-200/80">
          <CardContent className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{counts.Pending}</p>
          </CardContent>
        </Card>
        <Card className="border-slate-200/80">
          <CardContent className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Submitted</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{counts.Submitted}</p>
          </CardContent>
        </Card>
        <Card className="border-slate-200/80">
          <CardContent className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Approved</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{counts.Approved}</p>
          </CardContent>
        </Card>
        <Card className="border-slate-200/80">
          <CardContent className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">Revision Required</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{counts["Revision Required"]}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search deliverables or projects..."
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="sm:w-52"
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Submitted">Submitted</option>
          <option value="Approved">Approved</option>
          <option value="Revision Required">Revision Required</option>
        </Select>
      </div>

      {error && (
        <Card className="border-rose-200 bg-rose-50/70">
          <CardContent className="p-4 text-sm text-rose-700 flex items-center justify-between">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={fetchDeliverables}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : filteredDeliverables.length === 0 ? (
        <Card className="border-slate-200/80">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 mb-4">
              <PackageCheck className="h-6 w-6" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">No deliverables found</h2>
            <p className="text-sm text-slate-500 max-w-sm mt-1 mb-5">
              {search || statusFilter
                ? "Try adjusting your search or status filter."
                : "Add your first deliverable to track client handoffs and approvals."}
            </p>
            <Button
              onClick={() => {
                setDeliverableToEdit(null);
                setIsModalOpen(true);
              }}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              <span>Add Deliverable</span>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedDeliverables.map((item) => {
              const proj = typeof item.project === "object" ? item.project : null;
              const statusBadge = getStatusBadgeVariant(item.status);
              return (
                <Card key={item._id} className="border-slate-200/80 hover:shadow-md transition-shadow flex flex-col">
                  <CardContent className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-slate-900 line-clamp-1">{item.title}</h3>
                        <span
                          className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full mr-1 ${statusBadge.dot}`} aria-hidden="true" />
                          {item.status}
                        </span>
                      </div>

                      {proj && (
                        <Link
                          href={`/projects/${proj._id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                        >
                          <Briefcase className="h-3.5 w-3.5" />
                          <span className="truncate">{proj.title}</span>
                        </Link>
                      )}

                      {item.description && (
                        <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                      )}

                      {item.feedback && (
                        <div className="rounded-xl bg-amber-50/70 border border-amber-200/60 p-2.5 text-xs text-amber-900 flex items-start gap-2">
                          <MessageSquare className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
                          <span className="line-clamp-2">{item.feedback}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        {item.submissionDate && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(item.submissionDate)}
                          </span>
                        )}
                        {item.fileUrl && (
                          <a
                            href={item.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-indigo-600 hover:underline font-medium"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Link
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setDeliverableToEdit(item);
                            setIsModalOpen(true);
                          }}
                          aria-label={`Edit ${item.title}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(item._id)}
                          aria-label={`Delete ${item.title}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredDeliverables.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      <DeliverableFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setDeliverableToEdit(null);
        }}
        onSuccess={() => {
          invalidateCache("/api/deliverables");
          invalidateCache("/api/dashboard");
          fetchDeliverables();
        }}
        deliverableToEdit={deliverableToEdit}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Deliverable"
        description="Are you sure you want to delete this deliverable? This action cannot be undone."
        confirmText="Delete"
        isLoading={isDeleting}
      />
    </div>
  );
}
