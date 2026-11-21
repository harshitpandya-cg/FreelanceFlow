"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  Building,
  User,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  CheckSquare,
  FileText,
  CreditCard,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ProjectFormModal } from "@/components/projects/ProjectFormModal";
import { TaskFormModal } from "@/components/tasks/TaskFormModal";
import { DeliverableFormModal } from "@/components/deliverables/DeliverableFormModal";
import { PaymentFormModal } from "@/components/payments/PaymentFormModal";
import {
  ProjectType,
  TaskType,
  DeliverableType,
  PaymentType,
  ClientType,
} from "@/types";
import {
  formatCurrency,
  formatDate,
  getStatusBadgeVariant,
  getPriorityBadgeVariant,
} from "@/lib/utils";

interface DetailedProject extends ProjectType {
  client: ClientType;
  tasks: TaskType[];
  deliverables: DeliverableType[];
  payments: PaymentType[];
  totalPaid: number;
  outstandingBalance: number;
}

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = React.useState<DetailedProject | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [activeTab, setActiveTab] = React.useState<"tasks" | "deliverables" | "payments">("tasks");

  const [isEditProjectOpen, setIsEditProjectOpen] = React.useState(false);
  const [isDeleteProjectOpen, setIsDeleteProjectOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const [isTaskModalOpen, setIsTaskModalOpen] = React.useState(false);
  const [taskToEdit, setTaskToEdit] = React.useState<TaskType | null>(null);
  const [taskToDelete, setTaskToDelete] = React.useState<TaskType | null>(null);

  const [isDeliverableModalOpen, setIsDeliverableModalOpen] = React.useState(false);
  const [deliverableToEdit, setDeliverableToEdit] = React.useState<DeliverableType | null>(null);
  const [deliverableToDelete, setDeliverableToDelete] = React.useState<DeliverableType | null>(null);

  const [isPaymentModalOpen, setIsPaymentModalOpen] = React.useState(false);
  const [paymentToDelete, setPaymentToDelete] = React.useState<PaymentType | null>(null);

  const fetchProjectDetails = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      const data = await res.json();
      if (data.success) {
        setProject(data.data);
      } else {
        setError(data.error || "Project not found");
      }
    } catch {
      setError("Failed to fetch project details");
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  React.useEffect(() => {
    fetchProjectDetails();
  }, [fetchProjectDetails]);

  const handleDeleteProject = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Project deleted successfully");
        router.push("/projects");
      } else {
        toast.error(data.error || "Failed to delete project");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete project");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleTaskStatus = async (task: TaskType) => {
    const nextStatus =
      task.status === "Completed"
        ? "To Do"
        : task.status === "To Do"
        ? "In Progress"
        : "Completed";

    try {
      const res = await fetch(`/api/tasks/${task._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(`Task moved to "${nextStatus}"`);
        fetchProjectDetails();
      }
    } catch {
      toast.error("Failed to update task status");
    }
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      const res = await fetch(`/api/tasks/${taskToDelete._id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Task deleted successfully");
        setTaskToDelete(null);
        fetchProjectDetails();
      }
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const handleDeleteDeliverable = async () => {
    if (!deliverableToDelete) return;
    try {
      const res = await fetch(`/api/deliverables/${deliverableToDelete._id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Deliverable removed");
        setDeliverableToDelete(null);
        fetchProjectDetails();
      }
    } catch {
      toast.error("Failed to remove deliverable");
    }
  };

  const handleDeletePayment = async () => {
    if (!paymentToDelete) return;
    try {
      const res = await fetch(`/api/payments/${paymentToDelete._id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Payment record deleted");
        setPaymentToDelete(null);
        fetchProjectDetails();
      }
    } catch {
      toast.error("Failed to delete payment record");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40 rounded-lg" />
        <Skeleton className="h-48 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center shadow-sm">
        <h3 className="text-base font-bold text-rose-900">
          Project Not Found
        </h3>
        <p className="mt-1 text-sm text-rose-600">{error || "Unable to locate project."}</p>
        <Link href="/projects" className="mt-4 inline-block">
          <Button variant="outline">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  const statusBadge = getStatusBadgeVariant(project.status);
  const priorityBadge = getPriorityBadgeVariant(project.priority);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditProjectOpen(true)}
          >
            <Edit2 className="mr-1.5 h-3.5 w-3.5" />
            Edit Project
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setIsDeleteProjectOpen(true)}
          >
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      </div>

      <Card className="shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center text-[10px] font-semibold px-2.5 py-0.5 rounded-md border ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full mr-1 ${statusBadge.dot}`} />
                  {project.status}
                </span>
                <span
                  className={`inline-flex items-center text-[10px] font-semibold px-2.5 py-0.5 rounded-md border ${priorityBadge.bg} ${priorityBadge.text} ${priorityBadge.border}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full mr-1 ${priorityBadge.dot}`} />
                  {project.priority} Priority
                </span>
              </div>

              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {project.title}
              </h1>

              {project.description && (
                <p className="text-sm text-slate-600 leading-relaxed max-w-2xl pt-1">
                  {project.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-2 font-medium">
                <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200/60 shadow-sm">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>Started: {formatDate(project.startDate)}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200/60 shadow-sm">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  <span>Deadline: {formatDate(project.deadline)}</span>
                </div>
              </div>
            </div>

            {project.client && (
              <div className="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-4 md:w-80 shrink-0 shadow-sm">
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Client Information
                </p>
                <div className="mt-2.5">
                  <Link
                    href={`/clients/${project.client._id}`}
                    className="text-sm font-bold text-slate-900 hover:text-indigo-600 transition-colors block truncate"
                  >
                    {project.client.fullName}
                  </Link>
                  {project.client.companyName && (
                    <p className="text-xs font-semibold text-slate-500 flex items-center gap-1 mt-0.5">
                      <Building className="h-3 w-3 text-slate-400" />
                      {project.client.companyName}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 mt-1 truncate font-medium">
                    {project.client.email}
                  </p>
                  {project.client.phone && (
                    <p className="text-xs text-slate-400 mt-0.5">
                      {project.client.phone}
                    </p>
                  )}
                </div>
                <div className="mt-3.5 pt-2.5 border-t border-slate-200/60">
                  <Link
                    href={`/clients/${project.client._id}`}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group"
                  >
                    View Client Profile
                    <ExternalLink className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                Overall Progress
              </span>
              <span className="text-indigo-600">{project.progress}%</span>
            </div>
            <Progress value={project.progress} className="h-2" />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="shadow-sm border border-slate-200/80 rounded-2xl">
          <CardContent className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Project Budget
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatCurrency(project.budget)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-medium">Agreed project budget</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-emerald-100 bg-emerald-50/20 rounded-2xl">
          <CardContent className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Total Received
            </p>
            <p className="mt-2 text-2xl font-bold text-emerald-700">
              {formatCurrency(project.totalPaid)}
            </p>
            <p className="mt-1 text-xs text-emerald-700 font-medium">
              Verified received payments
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border border-amber-100 bg-amber-50/20 rounded-2xl">
          <CardContent className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              Outstanding Balance
            </p>
            <p className="mt-2 text-2xl font-bold text-amber-700">
              {formatCurrency(project.outstandingBalance)}
            </p>
            <p className="mt-1 text-xs text-amber-700 font-medium">Remaining unpaid balance</p>
          </CardContent>
        </Card>
      </div>

      <div className="border-b border-slate-200">
        <div className="flex gap-6 text-sm font-semibold">
          <button
            onClick={() => setActiveTab("tasks")}
            className={`pb-3.5 border-b-2 flex items-center gap-2 transition-all duration-150 ${
              activeTab === "tasks"
                ? "border-indigo-600 text-indigo-600 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <CheckSquare className="h-4 w-4" />
            Tasks & Milestones ({project.tasks?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("deliverables")}
            className={`pb-3.5 border-b-2 flex items-center gap-2 transition-all duration-150 ${
              activeTab === "deliverables"
                ? "border-indigo-600 text-indigo-600 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <FileText className="h-4 w-4" />
            Deliverables & Links ({project.deliverables?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("payments")}
            className={`pb-3.5 border-b-2 flex items-center gap-2 transition-all duration-150 ${
              activeTab === "payments"
                ? "border-indigo-600 text-indigo-600 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <CreditCard className="h-4 w-4" />
            Payment Records ({project.payments?.length || 0})
          </button>
        </div>
      </div>

      {activeTab === "tasks" && (
        <Card className="shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3 bg-slate-50/40 border-b border-slate-100">
            <div>
              <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
                Project Tasks
              </CardTitle>
              <p className="text-xs text-slate-400 mt-0.5">
                Mark tasks complete to dynamically advance project progress.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setTaskToEdit(null);
                setIsTaskModalOpen(true);
              }}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Add Task
            </Button>
          </CardHeader>
          <CardContent className="pt-4">
            {!project.tasks || project.tasks.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                <CheckSquare className="h-8 w-8 text-slate-300 mx-auto stroke-[1.5] mb-2" />
                <p className="text-sm font-semibold text-slate-600">No tasks yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  Add tasks to break down this project into trackable milestones.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {project.tasks.map((task) => {
                  const pBadge = getPriorityBadgeVariant(task.priority);
                  const isCompleted = task.status === "Completed";

                  return (
                    <div
                      key={task._id}
                      className="py-3.5 flex items-center justify-between gap-3 group hover:bg-slate-50/70 px-2 -mx-2 rounded-xl transition-colors"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <button
                          onClick={() => handleToggleTaskStatus(task)}
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border transition-all duration-150 ${
                            isCompleted
                              ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                              : "border-slate-300 hover:border-indigo-500 text-transparent"
                          }`}
                          title="Click to toggle status"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </button>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-semibold truncate transition-all ${
                              isCompleted
                                ? "line-through text-slate-400 font-normal"
                                : "text-slate-900"
                            }`}
                          >
                            {task.title}
                          </p>
                          {task.description && (
                            <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                              {task.description}
                            </p>
                          )}
                          <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 font-medium">
                            {task.dueDate && (
                              <span className="flex items-center gap-1 text-slate-500">
                                <Clock className="h-3 w-3" />
                                Due {formatDate(task.dueDate)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-md border ${pBadge.bg} ${pBadge.text} ${pBadge.border}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full mr-1 ${pBadge.dot}`} />
                          {task.priority}
                        </span>

                        <span
                          className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                            getStatusBadgeVariant(task.status).bg
                          } ${getStatusBadgeVariant(task.status).text} ${
                            getStatusBadgeVariant(task.status).border
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full mr-1 ${
                              getStatusBadgeVariant(task.status).dot
                            }`}
                          />
                          {task.status}
                        </span>

                        <div className="flex items-center gap-1 pl-1">
                          <button
                            onClick={() => {
                              setTaskToEdit(task);
                              setIsTaskModalOpen(true);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                            title="Edit task"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setTaskToDelete(task)}
                            className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete task"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === "deliverables" && (
        <Card className="shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3 bg-slate-50/40 border-b border-slate-100">
            <div>
              <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
                Project Deliverables & Assets
              </CardTitle>
              <p className="text-xs text-slate-400 mt-0.5">
                Figma prototypes, asset packages, code repos, and client review status.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setDeliverableToEdit(null);
                setIsDeliverableModalOpen(true);
              }}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Add Deliverable
            </Button>
          </CardHeader>
          <CardContent className="pt-4">
            {!project.deliverables || project.deliverables.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                <FileText className="h-8 w-8 text-slate-300 mx-auto stroke-[1.5] mb-2" />
                <p className="text-sm font-semibold text-slate-600">No deliverables logged</p>
                <p className="text-xs text-slate-400 mt-1">
                  Add deliverables to provide your client with access links and review statuses.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {project.deliverables.map((item) => {
                  const sBadge = getStatusBadgeVariant(item.status);
                  return (
                    <div
                      key={item._id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 px-2 -mx-2 rounded-xl transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {item.title}
                          </p>
                          {item.fileUrl && (
                            <a
                              href={item.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1 text-xs font-semibold bg-indigo-50/80 px-2 py-0.5 rounded border border-indigo-100 transition-colors"
                              title="Open external attachment link"
                            >
                              <span>Open Link</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>

                        {item.description && (
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        )}

                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-1 font-medium">
                          {item.submissionDate && (
                            <span>Submitted: {formatDate(item.submissionDate)}</span>
                          )}
                          {item.fileUrl && (
                            <>
                              <span>•</span>
                              <span className="truncate max-w-xs font-mono text-[11px] text-slate-400">
                                {item.fileUrl}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-md border ${sBadge.bg} ${sBadge.text} ${sBadge.border}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full mr-1 ${sBadge.dot}`} />
                          {item.status}
                        </span>

                        <div className="flex items-center gap-1 pl-1">
                          <button
                            onClick={() => {
                              setDeliverableToEdit(item);
                              setIsDeliverableModalOpen(true);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                            title="Edit deliverable"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setDeliverableToDelete(item)}
                            className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete deliverable"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === "payments" && (
        <Card className="shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3 bg-slate-50/40 border-b border-slate-100">
            <div>
              <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
                Payment History
              </CardTitle>
              <p className="text-xs text-slate-400 mt-0.5">
                All client payments recorded against this project contract.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setIsPaymentModalOpen(true)}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Record Payment
            </Button>
          </CardHeader>
          <CardContent className="pt-4">
            {!project.payments || project.payments.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                <CreditCard className="h-8 w-8 text-slate-300 mx-auto stroke-[1.5] mb-2" />
                <p className="text-sm font-semibold text-slate-600">No payments recorded yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  Log deposit and milestone payment receipts here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {project.payments.map((p) => (
                  <div
                    key={p._id}
                    className="py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 px-2 -mx-2 rounded-xl transition-colors"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {formatCurrency(p.amount)}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 font-medium">
                        {formatDate(p.paymentDate)} via{" "}
                        <span className="font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200/60">
                          {p.paymentMethod}
                        </span>
                      </p>
                      {p.notes && (
                        <p className="text-xs text-slate-400 italic mt-0.5">
                          &ldquo;{p.notes}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPaymentToDelete(p)}
                        className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete payment record"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <ProjectFormModal
        isOpen={isEditProjectOpen}
        onClose={() => setIsEditProjectOpen(false)}
        onSuccess={fetchProjectDetails}
        projectToEdit={project}
      />

      <TaskFormModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setTaskToEdit(null);
        }}
        onSuccess={fetchProjectDetails}
        taskToEdit={taskToEdit}
        defaultProjectId={project._id}
      />

      <DeliverableFormModal
        isOpen={isDeliverableModalOpen}
        onClose={() => {
          setIsDeliverableModalOpen(false);
          setDeliverableToEdit(null);
        }}
        onSuccess={fetchProjectDetails}
        deliverableToEdit={deliverableToEdit}
        defaultProjectId={project._id}
      />

      <PaymentFormModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onSuccess={fetchProjectDetails}
        defaultProjectId={project._id}
        defaultClientId={project.client?._id}
      />

      <ConfirmDialog
        isOpen={isDeleteProjectOpen}
        onClose={() => setIsDeleteProjectOpen(false)}
        onConfirm={handleDeleteProject}
        isLoading={isDeleting}
        title="Delete Project?"
        description={`Are you sure you want to delete "${project.title}"? Associated tasks, deliverables, and payments will also be deleted.`}
      />

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleDeleteTask}
        title="Delete Task?"
        description={`Are you sure you want to delete task "${taskToDelete?.title}"?`}
      />

      <ConfirmDialog
        isOpen={Boolean(deliverableToDelete)}
        onClose={() => setDeliverableToDelete(null)}
        onConfirm={handleDeleteDeliverable}
        title="Delete Deliverable?"
        description={`Are you sure you want to delete "${deliverableToDelete?.title}"?`}
      />

      <ConfirmDialog
        isOpen={Boolean(paymentToDelete)}
        onClose={() => setPaymentToDelete(null)}
        onConfirm={handleDeletePayment}
        title="Delete Payment Record?"
        description="Are you sure you want to remove this payment entry?"
      />
    </div>
  );
}
