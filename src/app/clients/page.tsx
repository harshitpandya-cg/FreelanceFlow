"use client";

import * as React from "react";
import Link from "next/link";
import {
  Users,
  Plus,
  Search,
  Mail,
  Phone,
  Building,
  MapPin,
  Edit2,
  Trash2,
  ArrowRight,
  X,
  LayoutGrid,
  List,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";
import { ClientFormModal } from "@/components/clients/ClientFormModal";
import { DbStatusBanner } from "@/components/layout/DbStatusBanner";
import { ClientType } from "@/types";
import { getCachedData, setCachedData, invalidateCache } from "@/lib/cache";

const CLIENTS_CACHE_KEY = "/api/clients";
const PAGE_SIZE = 9;

export default function ClientsPage() {
  const initialCached = getCachedData<ClientType[]>(CLIENTS_CACHE_KEY);
  const [clients, setClients] = React.useState<ClientType[]>(initialCached || []);
  const [search, setSearch] = React.useState("");
  const [sortBy, setSortBy] = React.useState<"newest" | "name-asc" | "name-desc" | "company">("newest");
  const [viewMode, setViewMode] = React.useState<"grid" | "table">("grid");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(!initialCached);
  const [error, setError] = React.useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [clientToEdit, setClientToEdit] = React.useState<ClientType | null>(null);
  const [clientToDelete, setClientToDelete] = React.useState<ClientType | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const sortedClients = React.useMemo(() => {
    const list = [...clients];
    if (sortBy === "name-asc") return list.sort((a, b) => a.fullName.localeCompare(b.fullName));
    if (sortBy === "name-desc") return list.sort((a, b) => b.fullName.localeCompare(a.fullName));
    if (sortBy === "company") {
      return list.sort((a, b) => (a.companyName || "").localeCompare(b.companyName || ""));
    }
    return list;
  }, [clients, sortBy]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [search, sortBy]);

  const paginatedClients = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return sortedClients.slice(start, start + PAGE_SIZE);
  }, [sortedClients, currentPage]);

  const isFirstMount = React.useRef(true);

  const fetchClients = React.useCallback(async () => {
    const trimmed = search.trim();
    const url = trimmed
      ? `/api/clients?search=${encodeURIComponent(trimmed)}`
      : CLIENTS_CACHE_KEY;

    if (!getCachedData<ClientType[]>(url) && !trimmed) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setClients(data.data);
        setCachedData(url, data.data);
      } else {
        setError(data.error || "Failed to load clients");
      }
    } catch {
      setError("Failed to fetch clients from database");
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  React.useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      fetchClients();
      return;
    }
    const timer = setTimeout(() => {
      fetchClients();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchClients]);

  const handleDeleteClient = async () => {
    if (!clientToDelete) return;
    setIsDeleting(true);
    const deletedId = clientToDelete._id;
    try {
      const res = await fetch(`/api/clients/${deletedId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Client deleted successfully");
        setClients((prev) => prev.filter((c) => c._id !== deletedId));
        setClientToDelete(null);
        invalidateCache();
        fetchClients();
      } else {
        toast.error(data.error || "Failed to delete client");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete client");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Clients
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage your clients, contact details, and project history.
          </p>
        </div>

        {!isLoading && clients.length > 0 && (
          <Button
            onClick={() => {
              setClientToEdit(null);
              setIsFormOpen(true);
            }}
            className="shadow-sm"
          >
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Add Client
          </Button>
        )}
      </div>

      <DbStatusBanner error={error} onRefresh={fetchClients} />

      <div className="flex items-center gap-3">
        <div role="search" className="relative flex-1 max-w-md">
          <label htmlFor="clients-search" className="sr-only">
            Search clients by name, email, or company
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <Input
            id="clients-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients by name, email, or company..."
            className="pl-9 pr-9 bg-white"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear client search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            aria-label="Sort clients"
            className="w-40"
          >
            <option value="newest">Newest First</option>
            <option value="name-asc">Name (A-Z)</option>
            <option value="name-desc">Name (Z-A)</option>
            <option value="company">Company (A-Z)</option>
          </Select>
          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`rounded-lg p-1.5 transition-colors ${
                viewMode === "grid" ? "bg-indigo-50 text-indigo-600" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table view"
              className={`rounded-lg p-1.5 transition-colors ${
                viewMode === "table" ? "bg-indigo-50 text-indigo-600" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      ) : clients.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Users className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">
            No clients found
          </h3>
          <p className="mt-1 text-sm text-slate-600 max-w-sm mx-auto">
            {search.trim()
              ? `No clients matched your search "${search}". Try clearing the search filter.`
              : "Start by creating your first client profile to associate with projects and invoices."}
          </p>
          <div className="mt-5">
            {search.trim() ? (
              <Button variant="outline" onClick={() => setSearch("")}>
                Clear Search
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setClientToEdit(null);
                  setIsFormOpen(true);
                }}
              >
                <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Add Your First Client
              </Button>
            )}
          </div>
        </div>
      ) : viewMode === "table" ? (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200/80 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedClients.map((client) => (
                  <tr key={client._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <Link href={`/clients/${client._id}`} className="hover:text-indigo-600">
                        {client.fullName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{client.companyName || "—"}</td>
                    <td className="px-4 py-3 text-slate-600">{client.email}</td>
                    <td className="px-4 py-3 text-slate-600">{client.phone || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/clients/${client._id}`}
                          className="rounded-lg px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                        >
                          Details
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setClientToEdit(client);
                            setIsFormOpen(true);
                          }}
                          aria-label={`Edit ${client.fullName}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setClientToDelete(client)}
                          aria-label={`Delete ${client.fullName}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={currentPage}
            totalItems={sortedClients.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedClients.map((client) => (
            <Card
              key={client._id}
              className="hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-150 flex flex-col justify-between group shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 text-white font-bold text-sm shadow-sm ring-2 ring-indigo-50"
                      aria-hidden="true"
                    >
                      {client.fullName
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                    <div>
                      <Link
                        href={`/clients/${client._id}`}
                        className="text-base font-bold text-slate-900 group-hover:text-indigo-600 focus-visible:outline-none focus-visible:underline transition-colors"
                      >
                        {client.fullName}
                      </Link>
                      {client.companyName ? (
                        <p className="text-xs font-semibold text-slate-600 flex items-center gap-1 mt-0.5">
                          <Building className="h-3 w-3 text-slate-500" aria-hidden="true" />
                          {client.companyName}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-500 mt-0.5">Individual</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setClientToEdit(client);
                        setIsFormOpen(true);
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-colors"
                      title="Edit client"
                      aria-label={`Edit ${client.fullName}`}
                    >
                      <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setClientToDelete(client)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 transition-colors"
                      title="Delete client"
                      aria-label={`Delete ${client.fullName}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3.5">
                  <div className="flex items-center gap-2 truncate">
                    <Mail className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                    <span className="truncate font-medium">{client.email}</span>
                  </div>
                  {client.phone && (
                    <div className="flex items-center gap-2 truncate">
                      <Phone className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                      <span className="font-medium">{client.phone}</span>
                    </div>
                  )}
                  {client.address && (
                    <div className="flex items-center gap-2 truncate">
                      <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                      <span className="truncate text-slate-600">{client.address}</span>
                    </div>
                  )}
                </div>

                {client.notes && (
                  <p className="mt-3.5 line-clamp-2 text-xs text-slate-600 italic bg-slate-50/80 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                    &ldquo;{client.notes}&rdquo;
                  </p>
                )}
              </CardContent>

              <div className="border-t border-slate-100 px-5 py-3 bg-slate-50/60 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">View Dossier</span>
                <Link
                  href={`/clients/${client._id}`}
                  aria-label={`View dossier for ${client.fullName}`}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-700 focus-visible:outline-none focus-visible:underline flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                >
                  Details
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalItems={sortedClients.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      <ClientFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setClientToEdit(null);
        }}
        onSuccess={() => {
          invalidateCache();
          fetchClients();
        }}
        clientToEdit={clientToEdit}
      />

      <ConfirmDialog
        isOpen={Boolean(clientToDelete)}
        onClose={() => setClientToDelete(null)}
        onConfirm={handleDeleteClient}
        isLoading={isDeleting}
        title="Delete Client Profile?"
        description={`Are you sure you want to delete ${clientToDelete?.fullName}? All associated projects and recorded payments will also be permanently deleted.`}
      />
    </div>
  );
}
