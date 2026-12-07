"use client";

import * as React from "react";
import Link from "next/link";
import { FileText, Plus, Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getCachedData, setCachedData, invalidateCache } from "@/lib/cache";
import { ClientType, ProjectType } from "@/types";

interface InvoiceRecord {
  _id: string;
  invoiceNumber: string;
  client: ClientType | string;
  project?: ProjectType | string | null;
  issueDate: string;
  dueDate: string;
  total: number;
  paidAmount: number;
  balance: number;
  status: string;
}

export default function InvoicesPage() {
  const cachedInvoices = getCachedData<InvoiceRecord[]>("/api/invoices");
  const [invoices, setInvoices] = React.useState<InvoiceRecord[]>(cachedInvoices || []);
  const [clients, setClients] = React.useState<ClientType[]>([]);
  const [projects, setProjects] = React.useState<ProjectType[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = React.useState(false);
  const [statusFilter, setStatusFilter] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(!cachedInvoices);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const [clientId, setClientId] = React.useState("");
  const [projectId, setProjectId] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [taxRate, setTaxRate] = React.useState("0");
  const [discountAmount, setDiscountAmount] = React.useState("0");
  const [itemDesc, setItemDesc] = React.useState("");
  const [itemQty, setItemQty] = React.useState("1");
  const [itemPrice, setItemPrice] = React.useState("500");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const fetchInvoices = React.useCallback(async () => {
    const url = statusFilter ? `/api/invoices?status=${encodeURIComponent(statusFilter)}` : "/api/invoices";
    if (!getCachedData<InvoiceRecord[]>(url)) {
      setIsLoading(true);
    }
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setInvoices(data.data || []);
        setCachedData(url, data.data || []);
      }
    } catch {
      toast.error("Failed to load invoices");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  const loadModalOptions = React.useCallback(async () => {
    if (clients.length > 0 && projects.length > 0) return;
    setIsLoadingOptions(true);
    try {
      const [cliRes, projRes] = await Promise.all([
        fetch("/api/clients"),
        fetch("/api/projects"),
      ]);
      const [cliData, projData] = await Promise.all([cliRes.json(), projRes.json()]);
      if (cliData.success) setClients(cliData.data || []);
      if (projData.success) setProjects(projData.data || []);
    } catch {
    } finally {
      setIsLoadingOptions(false);
    }
  }, [clients.length, projects.length]);

  React.useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const handleOpenModal = () => {
    setIsModalOpen(true);
    loadModalOptions();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: clientId,
          project: projectId || null,
          dueDate,
          taxRate: Number(taxRate) || 0,
          discountAmount: Number(discountAmount) || 0,
          status: "Sent",
          lineItems: [
            {
              description: itemDesc,
              quantity: Number(itemQty) || 1,
              unitPrice: Number(itemPrice) || 0,
            },
          ],
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Invoice created");
        setIsModalOpen(false);
        setItemDesc("");
        invalidateCache("/api/invoices");
        fetchInvoices();
      } else {
        toast.error(data.error || "Failed to create invoice");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      toast.success("Invoice deleted");
      invalidateCache("/api/invoices");
      fetchInvoices();
    } else {
      toast.error(data.error || "Failed to delete");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Invoices</h1>
          <p className="text-sm text-slate-500 mt-1">
            Generate sequential invoices, track balances, and export PDFs.
          </p>
        </div>
        <Button
          onMouseEnter={loadModalOptions}
          onFocus={loadModalOptions}
          onClick={handleOpenModal}
          className="gap-2 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>New Invoice</span>
        </Button>
      </div>

      <div className="flex justify-end">
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-44 bg-white"
          aria-label="Filter invoices by status"
        >
          <option value="">All Statuses</option>
          <option value="Draft">Draft</option>
          <option value="Sent">Sent</option>
          <option value="Partially Paid">Partially Paid</option>
          <option value="Paid">Paid</option>
          <option value="Overdue">Overdue</option>
          <option value="Cancelled">Cancelled</option>
        </Select>
      </div>

      <Card className="border-slate-200/80 rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-12 rounded-xl" />
            ))}
          </div>
        ) : invoices.length === 0 ? (
          <CardContent className="py-16 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">No invoices yet</h2>
            <p className="mt-1 text-sm text-slate-500">Create your first invoice to bill a client.</p>
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Number</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Balance</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => {
                  const clientName =
                    typeof inv.client === "object" && inv.client ? inv.client.fullName : "Client";
                  return (
                    <tr key={inv._id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-semibold text-slate-900">{inv.invoiceNumber}</td>
                      <td className="px-4 py-3 text-slate-600">{clientName}</td>
                      <td className="px-4 py-3 text-slate-600">{formatDate(inv.dueDate)}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">{formatCurrency(inv.total)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-amber-700">
                        {formatCurrency(inv.balance)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/invoices/${inv._id}`}
                            className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50"
                            title="Preview & PDF"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(inv._id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Invoice"
        description="Server-calculated totals and sequential numbering."
        maxWidth="md"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Client *</label>
            <Select required value={clientId} onChange={(e) => setClientId(e.target.value)} disabled={isLoadingOptions}>
              <option value="">{isLoadingOptions ? "Loading clients..." : "-- Select Client --"}</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.fullName}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Project (Optional)</label>
              <Select value={projectId} onChange={(e) => setProjectId(e.target.value)} disabled={isLoadingOptions}>
                <option value="">{isLoadingOptions ? "Loading projects..." : "None"}</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Due Date *</label>
              <Input type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Line Item Description *</label>
            <Input
              required
              value={itemDesc}
              onChange={(e) => setItemDesc(e.target.value)}
              placeholder="e.g. UI/UX Design & Frontend Development"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Quantity</label>
              <Input type="number" step="0.01" min="0.01" value={itemQty} onChange={(e) => setItemQty(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Unit Price ($)</label>
              <Input type="number" step="0.01" min="0" value={itemPrice} onChange={(e) => setItemPrice(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Tax Rate (%)</label>
              <Input type="number" step="0.1" min="0" max="100" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Discount ($)</label>
              <Input type="number" step="0.01" min="0" value={discountAmount} onChange={(e) => setDiscountAmount(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Invoice"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
