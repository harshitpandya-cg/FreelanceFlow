"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckSquare,
  Plus,
  Search,
  AlertCircle,
  Clock,
  CheckCircle2,
  Edit2,
  Trash2,
  Briefcase,
  X,
  List,
  Columns3,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";
import { TaskFormModal } from "@/components/tasks/TaskFormModal";
import { DbStatusBanner } from "@/components/layout/DbStatusBanner";
import { TaskType } from "@/types";
import {
  formatDate,
  getStatusBadgeVariant,
  getPriorityBadgeVariant,
} from "@/lib/utils";
import { getCachedData, setCachedData, invalidateCache } from "@/lib/cache";

const TASKS_CACHE_KEY = "/api/tasks?";
const PAGE_SIZE = 10;

export default function TasksPage() {
  const initialCached = getCachedData<TaskType[]>(TASKS_CACHE_KEY);
  const [tasks, setTasks] = React.useState<TaskType[]>(initialCached || []);
  const [viewMode, setViewMode] = React.useState<"list" | "kanban">("list");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [priorityFilter, setPriorityFilter] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(!initialCached);
  const [error, setError] = React.useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [taskToEdit, setTaskToEdit] = React.useState<TaskType | null>(null);
  const [taskToDelete, setTaskToDelete] = React.useState<TaskType | null>(null);
  const [isDeleteAllOpen, setIsDeleteAllOpen] = React.useState(false);
  const [isDeletingAll, setIsDeletingAll] = React.useState(false);
  React.useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, priorityFilter]);

  const paginatedTasks = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return tasks.slice(start, start + PAGE_SIZE);
  }, [tasks, currentPage]);

  const isFirstMount = React.useRef(true);

  const fetchTasks = React.useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.append("search", search.trim());
    if (statusFilter) params.append("status", statusFilter);
    if (priorityFilter) params.append("priority", priorityFilter);

    const url = `/api/tasks?${params.toString()}`;
    if (!getCachedData<TaskType[]>(url) && !search.trim() && !statusFilter && !priorityFilter) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setTasks(data.data);
        setCachedData(url, data.data);
      } else {
        setError(data.error || "Failed to load tasks");
      }
    } catch {
      setError("Failed to fetch tasks from database");
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter, priorityFilter]);

  React.useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      fetchTasks();
      return;
    }
    const timer = setTimeout(() => {
      fetchTasks();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  const handleToggleStatus = async (task: TaskType) => {
    const nextStatus: TaskType["status"] =
      task.status === "Completed"
        ? "To Do"
        : task.status === "To Do"
        ? "In Progress"
        : "Completed";

    const previousTasks = tasks;
    setTasks((prev) =>
      prev.map((t) => (t._id === task._id ? { ...t, status: nextStatus } : t))
    );

    try {
      const res = await fetch(`/api/tasks/${task._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(`Task moved to "${nextStatus}"`);
        invalidateCache();
      } else {
        setTasks(previousTasks);
        toast.error(json.error || "Failed to update status");
      }
    } catch {
      setTasks(previousTasks);
      toast.error("Failed to update status");
    }
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    const deletedId = taskToDelete._id;
    try {
      const res = await fetch(`/api/tasks/${deletedId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Task deleted successfully");
        setTasks((prev) => prev.filter((t) => t._id !== deletedId));
        setTaskToDelete(null);
        invalidateCache();
      } else {
        toast.error(data.error || "Failed to delete task");
      }
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const handleDeleteAllTasks = async () => {
    setIsDeletingAll(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("All tasks deleted successfully");
        setTasks([]);
        setIsDeleteAllOpen(false);
        invalidateCache();
      } else {
        toast.error(data.error || "Failed to delete all tasks");
      }
    } catch {
      toast.error("Failed to delete all tasks");
    } finally {
      setIsDeletingAll(false);
    }
  };

  const now = new Date();
  const overdueTasks = tasks.filter((t) => {
    if (!t.dueDate || t.status === "Completed") return false;
    return new Date(t.dueDate) < now;
  });

  const completedCount = tasks.filter((t) => t.status === "Completed").length;
  const inProgressCount = tasks.filter((t) => t.status === "In Progress").length;
  const todoCount = tasks.filter((t) => t.status === "To Do").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Tasks
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Organize action items, track deadlines, and monitor milestone completion.
          </p>
        </div>

        {!isLoading && tasks.length > 0 && (
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              onClick={() => setIsDeleteAllOpen(true)}
              className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200/80 shadow-sm"
            >
              <Trash2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Delete All
            </Button>
            <Button
              onClick={() => {
                setTaskToEdit(null);
                setIsFormOpen(true);
              }}
              className="shadow-sm"
            >
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add Task
            </Button>
          </div>
        )}
      </div>

      <DbStatusBanner error={error} onRefresh={fetchTasks} />

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm hover:border-slate-300 transition-colors">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">To Do</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{todoCount}</p>
        </div>
        <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-4 shadow-sm hover:border-blue-300 transition-colors">
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">In Progress</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">{inProgressCount}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 shadow-sm hover:border-emerald-300 transition-colors">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Completed</p>
          <p className="text-2xl font-bold text-emerald-900 mt-1">{completedCount}</p>
        </div>
        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4 shadow-sm hover:border-rose-300 transition-colors">
          <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700">Overdue</p>
          <p className="text-2xl font-bold text-rose-900 mt-1">{overdueTasks.length}</p>
        </div>
      </div>

      {overdueTasks.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4 flex items-center justify-between gap-3 text-rose-900 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <AlertCircle className="h-[18px] w-[18px]" aria-hidden="true" />
            </div>
            <span className="text-xs sm:text-sm font-semibold">
              You have <strong>{overdueTasks.length} overdue task{overdueTasks.length > 1 ? "s" : ""}</strong> that need attention.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setStatusFilter("To Do")}
            className="text-xs font-bold text-rose-700 underline hover:text-rose-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded px-1.5 py-0.5 shrink-0"
          >
            Show Pending
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div role="search" className="relative flex-1 max-w-sm">
          <label htmlFor="tasks-search" className="sr-only">
            Search tasks by title or description
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <Input
            id="tasks-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="pl-9 pr-9 bg-white"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear task search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <Select
            aria-label="Filter tasks by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-36 bg-white text-xs h-9"
          >
            <option value="">All Statuses</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </Select>

          <Select
            aria-label="Filter tasks by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-32 bg-white text-xs h-9"
          >
            <option value="">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </Select>

          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`rounded-lg p-1.5 transition-colors ${
                viewMode === "list" ? "bg-indigo-50 text-indigo-600" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              aria-label="Kanban view"
              className={`rounded-lg p-1.5 transition-colors ${
                viewMode === "kanban" ? "bg-indigo-50 text-indigo-600" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              <Columns3 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {viewMode === "kanban" && !isLoading && tasks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(["To Do", "In Progress", "Completed"] as const).map((colStatus) => {
            const colTasks = tasks.filter((t) => t.status === colStatus);
            return (
              <div key={colStatus} className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    {colStatus}
                  </h3>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 border border-slate-200/80">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {colTasks.map((task) => {
                    const projTitle = typeof task.project === "object" ? task.project?.title : "Project";
                    const isOverdue =
                      task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "Completed";
                    return (
                      <Card key={task._id} className="p-3.5 border-slate-200/80 bg-white shadow-sm space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900 line-clamp-2">{task.title}</p>
                          <button
                            type="button"
                            onClick={() => {
                              setTaskToEdit(task);
                              setIsFormOpen(true);
                            }}
                            aria-label={`Edit ${task.title}`}
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 shrink-0"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-500 truncate">{projTitle}</p>
                        <div className="flex items-center justify-between pt-1">
                          <span className={`text-[11px] font-medium ${isOverdue ? "text-rose-600 font-semibold" : "text-slate-400"}`}>
                            {task.dueDate ? formatDate(task.dueDate) : "No due date"}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">{task.priority}</span>
                        </div>
                      </Card>
                    );
                  })}
                  {colTasks.length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-6">No tasks</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
      <Card className="shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 rounded-xl" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CheckSquare className="mx-auto h-10 w-10 text-slate-300 stroke-[1.5]" />
            <h3 className="mt-3 text-sm font-bold text-slate-800">No tasks found</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              Add a task to break down your project into manageable action items.
            </p>
            <div className="mt-4">
              <Button
                size="sm"
                onClick={() => {
                  setTaskToEdit(null);
                  setIsFormOpen(true);
                }}
              >
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Add Task
              </Button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {paginatedTasks.map((task) => {
              const pBadge = getPriorityBadgeVariant(task.priority);
              const sBadge = getStatusBadgeVariant(task.status);
              const isCompleted = task.status === "Completed";
              const isOverdue =
                task.dueDate &&
                new Date(task.dueDate) < now &&
                task.status !== "Completed";

              const projectTitle =
                typeof task.project === "object"
                  ? task.project?.title
                  : "Associated Project";
              const projectId =
                typeof task.project === "object"
                  ? task.project?._id
                  : task.project;

              return (
                <div
                  key={task._id}
                  className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    isOverdue ? "bg-rose-50/25" : "hover:bg-slate-50/70"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(task)}
                      aria-label={`Mark "${task.title}" as next status (currently ${task.status})`}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 ${
                        isCompleted
                          ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                          : "border-slate-300 hover:border-indigo-500 text-transparent"
                      }`}
                      title="Click to advance status (To Do -> In Progress -> Completed)"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p
                          className={`text-sm font-semibold truncate transition-colors ${
                            isCompleted
                              ? "line-through text-slate-500 font-normal"
                              : "text-slate-900"
                          }`}
                        >
                          {task.title}
                        </p>
                        {isOverdue && (
                          <span className="text-[10px] font-bold text-rose-700 bg-rose-100/80 px-1.5 py-0.5 rounded border border-rose-200">
                            Overdue
                          </span>
                        )}
                      </div>

                      {task.description && (
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-1 leading-relaxed">
                          {task.description}
                        </p>
                      )}

                      <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500 font-medium">
                        {projectId ? (
                          <Link
                            href={`/projects/${projectId}`}
                            className="flex items-center gap-1 text-slate-600 hover:text-indigo-600 transition-colors truncate max-w-xs font-semibold"
                          >
                            <Briefcase className="h-3 w-3 text-slate-500 shrink-0" aria-hidden="true" />
                            <span className="truncate">{projectTitle}</span>
                          </Link>
                        ) : (
                          <span className="text-slate-500">No project</span>
                        )}

                        {task.dueDate && (
                          <>
                            <span aria-hidden="true">•</span>
                            <span
                              className={`flex items-center gap-1 ${
                                isOverdue ? "text-rose-600 font-bold" : "text-slate-600"
                              }`}
                            >
                              <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                              Due {formatDate(task.dueDate)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <span
                      className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-md border ${pBadge.bg} ${pBadge.text} ${pBadge.border}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full mr-1 ${pBadge.dot}`} aria-hidden="true" />
                      {task.priority}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleToggleStatus(task)}
                      aria-label={`Change status for "${task.title}", currently ${task.status}`}
                      className={`inline-flex items-center text-[10px] font-semibold px-2.5 py-0.5 rounded-md border hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-opacity ${sBadge.bg} ${sBadge.text} ${sBadge.border}`}
                      title="Click to advance status"
                    >
                      <span className={`h-1.5 w-1.5 rounded-full mr-1 ${sBadge.dot}`} aria-hidden="true" />
                      {task.status}
                    </button>

                    <div className="flex items-center gap-1 pl-1.5 border-l border-slate-200">
                      <button
                        type="button"
                        onClick={() => {
                          setTaskToEdit(task);
                          setIsFormOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-colors"
                        title="Edit task"
                        aria-label={`Edit task ${task.title}`}
                      >
                        <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setTaskToDelete(task)}
                        className="rounded-lg p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 transition-colors"
                        title="Delete task"
                        aria-label={`Delete task ${task.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
      )}
      {viewMode === "list" && !isLoading && (
        <Pagination
          currentPage={currentPage}
          totalItems={tasks.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      )}

      <TaskFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setTaskToEdit(null);
        }}
        onSuccess={() => {
          invalidateCache();
          fetchTasks();
        }}
        taskToEdit={taskToEdit}
      />

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleDeleteTask}
        title="Delete Task?"
        description={`Are you sure you want to delete task "${taskToDelete?.title}"?`}
      />

      <ConfirmDialog
        isOpen={isDeleteAllOpen}
        onClose={() => setIsDeleteAllOpen(false)}
        onConfirm={handleDeleteAllTasks}
        title="Delete All Tasks?"
        description="Are you sure you want to permanently delete all tasks? This action cannot be undone and will reset milestone progress on all projects."
        confirmText="Delete All Tasks"
        isLoading={isDeletingAll}
      />
    </div>
  );
}
