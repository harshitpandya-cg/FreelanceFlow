"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { ClientType, ProjectType } from "@/types";

const projectFormSchema = z.object({
  title: z.string().min(2, "Project title must be at least 2 characters"),
  description: z.string().optional(),
  client: z.string().min(1, "Please select an associated client"),
  budget: z.coerce.number().min(0, "Budget cannot be negative"),
  startDate: z.string().optional(),
  deadline: z.string().optional(),
  priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
  status: z
    .enum(["Planning", "In Progress", "On Hold", "Completed", "Cancelled"])
    .default("Planning"),
  progress: z.coerce.number().min(0).max(100).default(0),
});

type ProjectFormData = z.infer<typeof projectFormSchema>;

interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  projectToEdit?: ProjectType | null;
  defaultClientId?: string;
}

export function ProjectFormModal({
  isOpen,
  onClose,
  onSuccess,
  projectToEdit,
  defaultClientId,
}: ProjectFormModalProps) {
  const isEditing = Boolean(projectToEdit);
  const [clients, setClients] = React.useState<ClientType[]>([]);
  const [isLoadingClients, setIsLoadingClients] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      title: "",
      description: "",
      client: defaultClientId || "",
      budget: 0,
      startDate: "",
      deadline: "",
      priority: "Medium",
      status: "Planning",
      progress: 0,
    },
  });

  React.useEffect(() => {
    if (!isOpen) return;
    async function loadClients() {
      setIsLoadingClients(true);
      try {
        const res = await fetch("/api/clients");
        const json = await res.json();
        if (json.success) {
          setClients(json.data);
        }
      } catch (err) {
        console.error("Failed to load clients", err);
      } finally {
        setIsLoadingClients(false);
      }
    }
    loadClients();
  }, [isOpen]);

  React.useEffect(() => {
    if (projectToEdit) {
      const clientId =
        typeof projectToEdit.client === "object"
          ? (projectToEdit.client as any)._id
          : projectToEdit.client;

      const formatDateForInput = (d?: string) => {
        if (!d) return "";
        try {
          return new Date(d).toISOString().split("T")[0];
        } catch {
          return "";
        }
      };

      reset({
        title: projectToEdit.title || "",
        description: projectToEdit.description || "",
        client: clientId || defaultClientId || "",
        budget: projectToEdit.budget || 0,
        startDate: formatDateForInput(projectToEdit.startDate),
        deadline: formatDateForInput(projectToEdit.deadline),
        priority: projectToEdit.priority || "Medium",
        status: projectToEdit.status || "Planning",
        progress: projectToEdit.progress || 0,
      });
    } else {
      reset({
        title: "",
        description: "",
        client: defaultClientId || "",
        budget: 0,
        startDate: "",
        deadline: "",
        priority: "Medium",
        status: "Planning",
        progress: 0,
      });
    }
  }, [projectToEdit, defaultClientId, reset, isOpen]);

  const onSubmit = async (data: ProjectFormData) => {
    try {
      const url = isEditing
        ? `/api/projects/${projectToEdit!._id}`
        : "/api/projects";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save project");
      }

      toast.success(
        isEditing
          ? "Project updated successfully!"
          : "Project created successfully!"
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "An error occurred");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Project" : "Create New Project"}
      description={
        isEditing
          ? "Update details, timeline, and status for this engagement."
          : "Set up a new client project with budget, deliverables, and timeline."
      }
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Project Title <span className="text-rose-500">*</span>
          </label>
          <Input
            placeholder="e.g. Next.js SaaS Platform Redesign"
            {...register("title")}
            className={errors.title ? "border-rose-300 ring-rose-200" : ""}
          />
          {errors.title && (
            <p className="text-xs text-rose-500">{errors.title.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Associated Client <span className="text-rose-500">*</span>
            </label>
            <Select
              {...register("client")}
              className={errors.client ? "border-rose-300 ring-rose-200" : ""}
            >
              <option value="">
                {isLoadingClients ? "Loading clients..." : "-- Select Client --"}
              </option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.fullName} {c.companyName ? `(${c.companyName})` : ""}
                </option>
              ))}
            </Select>
            {errors.client && (
              <p className="text-xs text-rose-500">{errors.client.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Budget ($ USD) <span className="text-rose-500">*</span>
            </label>
            <Input
              type="number"
              step="50"
              placeholder="5000"
              {...register("budget")}
              className={errors.budget ? "border-rose-300 ring-rose-200" : ""}
            />
            {errors.budget && (
              <p className="text-xs text-rose-500">{errors.budget.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Priority
            </label>
            <Select {...register("priority")}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Status
            </label>
            <Select {...register("status")}>
              <option value="Planning">Planning</option>
              <option value="In Progress">In Progress</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Progress (%)
            </label>
            <Input
              type="number"
              min="0"
              max="100"
              placeholder="0"
              {...register("progress")}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Start Date
            </label>
            <Input type="date" {...register("startDate")} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Deadline
            </label>
            <Input type="date" {...register("deadline")} />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Description & Scope of Work
          </label>
          <Textarea
            rows={3}
            placeholder="Key deliverables, tech stack requirements, scope milestones..."
            {...register("description")}
          />
        </div>

        <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : isEditing
              ? "Update Project"
              : "Create Project"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
