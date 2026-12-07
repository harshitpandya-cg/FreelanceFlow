"use client";

import * as React from "react";
import Link from "next/link";
import {
  Briefcase,
  Plus,
  Search,
  LayoutGrid,
  List,
  Edit2,
  Trash2,
  ArrowRight,
  Clock,
  Building,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";
import { ProjectFormModal } from "@/components/projects/ProjectFormModal";
import { DbStatusBanner } from "@/components/layout/DbStatusBanner";
import { ProjectType } from "@/types";
import {
  formatCurrency,
  formatDate,
  getStatusBadgeVariant,
  getPriorityBadgeVariant,
} from "@/lib/utils";
import { getCachedData, setCachedData, invalidateCache } from "@/lib/cache";

const PROJECTS_CACHE_KEY = "/api/projects?";
const PAGE_SIZE = 9;

export default function ProjectsPage() {
  const initialCached = getCachedData<ProjectType[]>(PROJECTS_CACHE_KEY);
  const [projects, setProjects] = React.useState<ProjectType[]>(initialCached || []);
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [priorityFilter, setPriorityFilter] = React.useState("");
  const [deadlineFilter, setDeadlineFilter] = React.useState("");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(!initialCached);
  const [error, setError] = React.useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [projectToEdit, setProjectToEdit] = React.useState<ProjectType | null>(null);
  const [projectToDelete, setProjectToDelete] = React.useState<ProjectType | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const filteredProjects = React.useMemo(() => {
    if (!deadlineFilter) return projects;
    const now = new Date();
    const weekEnd = new Date();
    weekEnd.setDate(now.getDate() + 7);
    const monthEnd = new Date();
    monthEnd.setDate(now.getDate() + 30);

    return projects.filter((p) => {
      if (!p.deadline) return false;
      const d = new Date(p.deadline);
      if (deadlineFilter === "overdue") {
        return d < now && p.status !== "Completed" && p.status !== "Cancelled";
      }
      if (deadlineFilter === "week") {
        return d >= now && d <= weekEnd;
      }
      if (deadlineFilter === "month") {
        return d >= now && d <= monthEnd;
      }
      return true;
    });
  }, [projects, deadlineFilter]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, priorityFilter, deadlineFilter]);

  const paginatedProjects = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredProjects.slice(start, start + PAGE_SIZE);
  }, [filteredProjects, currentPage]);

  const isFirstMount = React.useRef(true);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const urlSearch = new URLSearchParams(window.location.search).get("search");
      if (urlSearch) {
        setSearch(urlSearch);
      }
    }
  }, []);

  const fetchProjects = React.useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.append("search", search.trim());
    if (statusFilter) params.append("status", statusFilter);
    if (priorityFilter) params.append("priority", priorityFilter);

    const url = `/api/projects?${params.toString()}`;
    if (!getCachedData<ProjectType[]>(url) && !search.trim() && !statusFilter && !priorityFilter) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setProjects(data.data);
        setCachedData(url, data.data);
      } else {
        setError(data.error || "Failed to load projects");
      }
    } catch {
      setError("Failed to fetch projects from database");
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter, priorityFilter]);

  React.useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      fetchProjects();
      return;
    }
    const timer = setTimeout(() => {
      fetchProjects();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchProjects]);

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;
    setIsDeleting(true);
    const deletedId = projectToDelete._id;
    try {
      const res = await fetch(`/api/projects/${deletedId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Project deleted successfully");
        setProjects((prev) => prev.filter((p) => p._id !== deletedId));
        setProjectToDelete(null);
        invalidateCache();
        fetchProjects();
      } else {
        toast.error(data.error || "Failed to delete project");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete project");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Projects
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Track project timelines, deliverables, milestones, and budgets.
          </p>
        </div>

        {!isLoading && projects.length > 0 && (
          <Button
            onClick={() => {
              setProjectToEdit(null);
              setIsFormOpen(true);
            }}
            className="shadow-sm"
          >
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Create Project
          </Button>
        )}
      </div>

      <DbStatusBanner error={error} onRefresh={fetchProjects} />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div role="search" className="relative flex-1 max-w-sm">
          <label htmlFor="projects-search" className="sr-only">
            Search projects by title or description
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <Input
            id="projects-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="pl-9 pr-9 bg-white"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear project search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            aria-label="Filter projects by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-36 bg-white text-xs h-9"
          >
            <option value="">All Statuses</option>
            <option value="Planning">Planning</option>
            <option value="In Progress">In Progress</option>
            <option value="On Hold">On Hold</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </Select>

          <Select
            aria-label="Filter projects by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-32 bg-white text-xs h-9"
          >
            <option value="">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </Select>

          <Select
            value={deadlineFilter}
            onChange={(e) => setDeadlineFilter(e.target.value)}
            aria-label="Filter projects by deadline"
            className="w-40"
          >
            <option value="">All Deadlines</option>
            <option value="overdue">Overdue</option>
            <option value="week">Due This Week</option>
            <option value="month">Due This Month</option>
          </Select>

          <div
            role="group"
            aria-label="Project view mode"
            className="flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              className={`rounded-lg p-1.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                viewMode === "grid"
                  ? "bg-indigo-50 text-indigo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              className={`rounded-lg p-1.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                viewMode === "list"
                  ? "bg-indigo-50 text-indigo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              title="List View"
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
              : "space-y-3"
          }
        >
          {[...Array(6)].map((_, i) => (
            <Skeleton
              key={i}
              className={viewMode === "grid" ? "h-64 rounded-2xl" : "h-16 rounded-xl"}
            />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Briefcase className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">
            No projects found
          </h3>
          <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
            {search.trim() || statusFilter || priorityFilter
              ? "No projects matched your criteria. Try adjusting or clearing your filters."
              : "Create your first project to organize tasks, track milestones, and manage deliverables."}
          </p>
          <div className="mt-5">
            <Button
              onClick={() => {
                setProjectToEdit(null);
                setIsFormOpen(true);
              }}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Create Project
            </Button>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedProjects.map((project) => {
            const statusBadge = getStatusBadgeVariant(project.status);
            const priorityBadge = getPriorityBadgeVariant(project.priority);
            const clientName =
              typeof project.client === "object"
                ? project.client?.fullName || project.client?.companyName
                : "Client";

            return (
              <Card
                key={project._id}
                className="hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-150 flex flex-col justify-between group shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden"
              >
                <CardContent className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-md border ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full mr-1 ${statusBadge.dot}`} aria-hidden="true" />
                      {project.status}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-md border ${priorityBadge.bg} ${priorityBadge.text} ${priorityBadge.border}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full mr-1 ${priorityBadge.dot}`} aria-hidden="true" />
                        {project.priority}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          setProjectToEdit(project);
                          setIsFormOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-colors"
                        title="Edit Project"
                        aria-label={`Edit ${project.title}`}
                      >
                        <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setProjectToDelete(project)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 transition-colors"
                        title="Delete Project"
                        aria-label={`Delete ${project.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3.5">
                    <Link
                      href={`/projects/${project._id}`}
                      className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors block truncate"
                    >
                      {project.title}
                    </Link>
                    <p className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-1.5 truncate">
                      <Building className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{clientName}</span>
                    </p>
                  </div>

                  {project.description && (
                    <p className="mt-2.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {project.description}
                    </p>
                  )}

                  <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-600">
                      <span>Completion</span>
                      <span className="text-slate-800">
                        {project.progress}%
                      </span>
                    </div>
                    <Progress value={project.progress} className="h-1.5" />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                        Budget
                      </span>
                      <span className="font-bold text-slate-900 mt-0.5 block">
                        {formatCurrency(project.budget)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                        Deadline
                      </span>
                      <span className="font-semibold text-slate-700 flex items-center gap-1 mt-0.5">
                        <Clock className="h-3 w-3 text-slate-400" />
                        {formatDate(project.deadline)}
                      </span>
                    </div>
                  </div>
                </CardContent>

                <div className="border-t border-slate-100 px-5 py-3 bg-slate-50/60 flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">Workspace</span>
                  <Link
                    href={`/projects/${project._id}`}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                  >
                    View Project
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            );
          })}
          </div>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredProjects.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <Card className="shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Project</th>
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Budget</th>
                  <th className="py-3.5 px-4">Deadline</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Progress</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedProjects.map((proj) => {
                  const statusBadge = getStatusBadgeVariant(proj.status);
                  const priorityBadge = getPriorityBadgeVariant(proj.priority);
                  const clientName =
                    typeof proj.client === "object"
                      ? proj.client?.fullName || proj.client?.companyName
                      : "Client";

                  return (
                    <tr
                      key={proj._id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <Link
                          href={`/projects/${proj._id}`}
                          className="hover:text-indigo-600 transition-colors"
                        >
                          {proj.title}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">{clientName}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {formatCurrency(proj.budget)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {formatDate(proj.deadline)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-md border ${priorityBadge.bg} ${priorityBadge.text} ${priorityBadge.border}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full mr-1 ${priorityBadge.dot}`} />
                          {proj.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-md border ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full mr-1 ${statusBadge.dot}`} />
                          {proj.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="w-24 flex items-center gap-2">
                          <Progress value={proj.progress} className="h-1.5 flex-1" />
                          <span className="text-[10px] font-bold text-slate-600 w-7 text-right">
                            {proj.progress}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link href={`/projects/${proj._id}`}>
                            <Button variant="outline" size="sm" className="h-7 text-xs px-2.5">
                              Details
                            </Button>
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setProjectToEdit(proj);
                              setIsFormOpen(true);
                            }}
                            className="p-1.5 text-slate-500 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-md transition-colors"
                            title="Edit"
                            aria-label={`Edit ${proj.title}`}
                          >
                            <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setProjectToDelete(proj)}
                            className="p-1.5 text-slate-500 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded-md transition-colors"
                            title="Delete"
                            aria-label={`Delete ${proj.title}`}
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
        </Card>
        <Pagination
          currentPage={currentPage}
          totalItems={filteredProjects.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      </div>
      )}

      <ProjectFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setProjectToEdit(null);
        }}
        onSuccess={() => {
          invalidateCache();
          fetchProjects();
        }}
        projectToEdit={projectToEdit}
      />

      <ConfirmDialog
        isOpen={Boolean(projectToDelete)}
        onClose={() => setProjectToDelete(null)}
        onConfirm={handleDeleteProject}
        isLoading={isDeleting}
        title="Delete Project?"
        description={`Are you sure you want to delete "${projectToDelete?.title}"? All associated tasks, deliverables, and payment logs will also be permanently deleted.`}
      />
    </div>
  );
}
