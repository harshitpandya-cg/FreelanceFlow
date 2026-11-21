"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Phone,
  Building,
  MapPin,
  Calendar,
  Briefcase,
  DollarSign,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  Clock,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ClientFormModal } from "@/components/clients/ClientFormModal";
import { ClientDetails, ProjectType } from "@/types";
import { formatCurrency, formatDate, getStatusBadgeVariant } from "@/lib/utils";

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;

  const [client, setClient] = React.useState<ClientDetails | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const fetchClientDetails = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/clients/${clientId}`);
      const data = await res.json();
      if (data.success) {
        setClient(data.data);
      } else {
        setError(data.error || "Client not found");
      }
    } catch {
      setError("Failed to load client details");
    } finally {
      setIsLoading(false);
    }
  }, [clientId]);

  React.useEffect(() => {
    fetchClientDetails();
  }, [fetchClientDetails]);

  const handleDeleteClient = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/clients/${clientId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Client deleted successfully");
        router.push("/clients");
      } else {
        toast.error(data.error || "Failed to delete client");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete client");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40 rounded-lg" />
        <Skeleton className="h-44 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center shadow-sm">
        <h3 className="text-base font-bold text-rose-900">
          Client Not Found
        </h3>
        <p className="mt-1 text-sm text-rose-600">{error || "Unable to locate client record."}</p>
        <Link href="/clients" className="mt-4 inline-block">
          <Button variant="outline">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back to Clients
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/clients"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Clients
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditOpen(true)}
          >
            <Edit2 className="mr-1.5 h-3.5 w-3.5" />
            Edit Profile
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setIsDeleteOpen(true)}
          >
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      </div>

      <Card className="shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-500 text-white font-bold text-2xl shadow-md shadow-indigo-500/20 ring-4 ring-indigo-50">
                {client.fullName
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {client.fullName}
                </h1>
                {client.companyName ? (
                  <p className="text-sm font-semibold text-slate-500 flex items-center gap-1.5 mt-1">
                    <Building className="h-4 w-4 text-slate-400" />
                    {client.companyName}
                  </p>
                ) : (
                  <p className="text-sm text-slate-400 mt-1">Individual Client</p>
                )}
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-1 font-medium">
                  <Calendar className="h-3 w-3" />
                  Client since {formatDate(client.createdAt)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 bg-slate-50/80 p-4 rounded-xl border border-slate-200/70 md:min-w-[340px]">
              <div className="flex items-center gap-2 truncate">
                <Mail className="h-4 w-4 text-indigo-500 shrink-0" />
                <span className="truncate font-medium">{client.email}</span>
              </div>
              {client.phone && (
                <div className="flex items-center gap-2 truncate">
                  <Phone className="h-4 w-4 text-indigo-500 shrink-0" />
                  <span className="font-medium">{client.phone}</span>
                </div>
              )}
              {client.address && (
                <div className="flex items-center gap-2 truncate sm:col-span-2">
                  <MapPin className="h-4 w-4 text-indigo-500 shrink-0" />
                  <span className="truncate text-slate-500">{client.address}</span>
                </div>
              )}
            </div>
          </div>

          {client.notes && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Client Notes
              </p>
              <p className="mt-1.5 text-sm text-slate-700 whitespace-pre-line bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/60 leading-relaxed">
                {client.notes}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="shadow-sm border border-slate-200/80 rounded-2xl">
          <CardContent className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Projects Budget
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatCurrency(client.totalBudget)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-medium">
              Across {client.projects?.length || 0} projects
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-emerald-100 bg-emerald-50/20 rounded-2xl">
          <CardContent className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Total Amount Paid
            </p>
            <p className="mt-2 text-2xl font-bold text-emerald-700">
              {formatCurrency(client.totalPaid)}
            </p>
            <p className="mt-1 text-xs text-emerald-700 font-medium">
              Received to date
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-amber-100 bg-amber-50/20 rounded-2xl">
          <CardContent className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              Outstanding Balance
            </p>
            <p className="mt-2 text-2xl font-bold text-amber-700">
              {formatCurrency(client.outstandingBalance)}
            </p>
            <p className="mt-1 text-xs text-amber-700 font-medium">
              Remaining unpaid balance
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
              Associated Projects
            </CardTitle>
            <p className="text-xs text-slate-400 mt-0.5">
              All projects contracted by this client
            </p>
          </div>
          <Link href="/projects">
            <Button size="sm">
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              New Project
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {!client.projects || client.projects.length === 0 ? (
            <div className="py-10 text-center text-slate-400">
              <Briefcase className="h-8 w-8 text-slate-300 mx-auto stroke-[1.5] mb-2" />
              <p className="text-sm font-semibold text-slate-600">No projects yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Create a project and link it to {client.fullName}.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {client.projects.map((proj: ProjectType) => {
                const badgeStyle = getStatusBadgeVariant(proj.status);
                return (
                  <div
                    key={proj._id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 px-2 -mx-2 rounded-xl transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/projects/${proj._id}`}
                        className="text-sm font-bold text-slate-900 hover:text-indigo-600 transition-colors block truncate"
                      >
                        {proj.title}
                      </Link>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 font-medium">
                        <span>Budget: {formatCurrency(proj.budget)}</span>
                        <span>•</span>
                        <span>Deadline: {formatDate(proj.deadline)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="w-28 flex flex-col gap-1">
                        <div className="flex justify-between text-[10px] font-semibold text-slate-500">
                          <span>Progress</span>
                          <span>{proj.progress}%</span>
                        </div>
                        <Progress value={proj.progress} className="h-1.5" />
                      </div>

                      <span
                        className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-md border ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full mr-1 ${badgeStyle.dot}`} />
                        {proj.status}
                      </span>

                      <Link href={`/projects/${proj._id}`}>
                        <Button variant="outline" size="sm" className="h-8 text-xs">
                          Details
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <ClientFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSuccess={fetchClientDetails}
        clientToEdit={client}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteClient}
        isLoading={isDeleting}
        title="Delete Client?"
        description={`Are you sure you want to delete ${client.fullName}? All associated projects and payments will also be permanently deleted.`}
      />
    </div>
  );
}
