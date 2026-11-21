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
import { TaskType, ProjectType } from "@/types";

const taskFormSchema = z.object({
  title: z.string().min(2, "Task title is required"),
  project: z.string().min(1, "Please select an associated project"),
  status: z.enum(["To Do", "In Progress", "Completed"]).default("To Do"),
  priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
  dueDate: z.string().optional(),
  description: z.string().optional(),
});

type TaskFormData = z.infer<typeof taskFormSchema>;

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  taskToEdit?: TaskType | null;
  defaultProjectId?: string;
  projects?: ProjectType[];
}

export function TaskFormModal({
  isOpen,
  onClose,
  onSuccess,
  taskToEdit,
  defaultProjectId,
  projects: propProjects,
}: TaskFormModalProps) {
  const isEditing = Boolean(taskToEdit);
  const [projects, setProjects] = React.useState<ProjectType[]>(propProjects || []);
  const [isLoadingProjects, setIsLoadingProjects] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: "",
      project: defaultProjectId || "",
      status: "To Do",
      priority: "Medium",
      dueDate: "",
      description: "",
    },
  });

  React.useEffect(() => {
    if (propProjects && propProjects.length > 0) {
      setProjects(propProjects);
    } else if (isOpen) {
      setIsLoadingProjects(true);
      fetch("/api/projects")
        .then((res) => res.json())
        .then((data) => {
          if (data.success) setProjects(data.data);
        })
        .catch(console.error)
        .finally(() => setIsLoadingProjects(false));
    }
  }, [isOpen, propProjects]);

  React.useEffect(() => {
    if (taskToEdit) {
      const projId =
        typeof taskToEdit.project === "object"
          ? (taskToEdit.project as any)._id
          : taskToEdit.project;

      const formatDateForInput = (d?: string) => {
        if (!d) return "";
        try {
          return new Date(d).toISOString().split("T")[0];
        } catch {
          return "";
        }
      };

      reset({
        title: taskToEdit.title || "",
        project: projId || defaultProjectId || "",
        status: taskToEdit.status || "To Do",
        priority: taskToEdit.priority || "Medium",
        dueDate: formatDateForInput(taskToEdit.dueDate),
        description: taskToEdit.description || "",
      });
    } else {
      reset({
        title: "",
        project: defaultProjectId || "",
        status: "To Do",
        priority: "Medium",
        dueDate: "",
        description: "",
      });
    }
  }, [taskToEdit, defaultProjectId, reset, isOpen]);

  const onSubmit = async (data: TaskFormData) => {
    try {
      const url = isEditing ? `/api/tasks/${taskToEdit!._id}` : "/api/tasks";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save task");
      }

      toast.success(
        isEditing ? "Task updated successfully!" : "Task created successfully!"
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
      title={isEditing ? "Edit Task" : "Add Task"}
      description={
        isEditing
          ? "Update status, due date, or priority for this item."
          : "Create an action item linked to an active project."
      }
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Task Title <span className="text-rose-500">*</span>
          </label>
          <Input
            placeholder="e.g. Design wireframes for mobile checkout"
            {...register("title")}
            className={errors.title ? "border-rose-300 ring-rose-200" : ""}
          />
          {errors.title && (
            <p className="text-xs text-rose-500">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Project <span className="text-rose-500">*</span>
          </label>
          <Select
            {...register("project")}
            disabled={Boolean(defaultProjectId && !isEditing)}
            className={errors.project ? "border-rose-300 ring-rose-200" : ""}
          >
            <option value="">
              {isLoadingProjects ? "Loading projects..." : "-- Select Project --"}
            </option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </Select>
          {errors.project && (
            <p className="text-xs text-rose-500">{errors.project.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Status
            </label>
            <Select {...register("status")}>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </Select>
          </div>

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
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Due Date
          </label>
          <Input type="date" {...register("dueDate")} />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Description
          </label>
          <Textarea
            rows={2}
            placeholder="Details, acceptance criteria, or links..."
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
              ? "Update Task"
              : "Add Task"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
