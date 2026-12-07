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
import { DeliverableType, ProjectType } from "@/types";

const deliverableFormSchema = z.object({
  title: z.string().min(2, "Deliverable title is required"),
  description: z.string().optional(),
  project: z.string().min(1, "Please select an associated project"),
  submissionDate: z.string().optional(),
  fileUrl: z.string().optional(),
  status: z
    .enum(["Pending", "Submitted", "Approved", "Revision Required"])
    .default("Pending"),
  feedback: z.string().optional(),
});

type DeliverableFormData = z.infer<typeof deliverableFormSchema>;

interface DeliverableFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  deliverableToEdit?: DeliverableType | null;
  defaultProjectId?: string;
  projects?: ProjectType[];
}

export function DeliverableFormModal({
  isOpen,
  onClose,
  onSuccess,
  deliverableToEdit,
  defaultProjectId,
  projects: propProjects,
}: DeliverableFormModalProps) {
  const isEditing = Boolean(deliverableToEdit);
  const [projects, setProjects] = React.useState<ProjectType[]>(propProjects || []);
  const [isLoadingProjects, setIsLoadingProjects] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DeliverableFormData>({
    resolver: zodResolver(deliverableFormSchema),
    defaultValues: {
      title: "",
      description: "",
      project: defaultProjectId || "",
      submissionDate: "",
      fileUrl: "",
      status: "Pending",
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
    if (deliverableToEdit) {
      const projId =
        typeof deliverableToEdit.project === "object"
          ? (deliverableToEdit.project as any)._id
          : deliverableToEdit.project;

      const formatDateForInput = (d?: string) => {
        if (!d) return "";
        try {
          return new Date(d).toISOString().split("T")[0];
        } catch {
          return "";
        }
      };

      reset({
        title: deliverableToEdit.title || "",
        description: deliverableToEdit.description || "",
        project: projId || defaultProjectId || "",
        submissionDate: formatDateForInput(deliverableToEdit.submissionDate),
        fileUrl: deliverableToEdit.fileUrl || "",
        status: deliverableToEdit.status || "Pending",
        feedback: deliverableToEdit.feedback || "",
      });
    } else {
      reset({
        title: "",
        description: "",
        project: defaultProjectId || "",
        submissionDate: "",
        fileUrl: "",
        status: "Pending",
        feedback: "",
      });
    }
  }, [deliverableToEdit, defaultProjectId, reset, isOpen]);

  const onSubmit = async (data: DeliverableFormData) => {
    try {
      const url = isEditing
        ? `/api/deliverables/${deliverableToEdit!._id}`
        : "/api/deliverables";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save deliverable");
      }

      toast.success(
        isEditing
          ? "Deliverable updated successfully!"
          : "Deliverable added successfully!"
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
      title={isEditing ? "Edit Deliverable" : "Add Deliverable"}
      description={
        isEditing
          ? "Update deliverable links and review status."
          : "Add deliverable files, design links, or assets for client review."
      }
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Deliverable Title <span className="text-rose-500">*</span>
          </label>
          <Input
            placeholder="e.g. High-Fidelity Figma Prototype v2"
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
              Review Status
            </label>
            <Select {...register("status")}>
              <option value="Pending">Pending</option>
              <option value="Submitted">Submitted</option>
              <option value="Approved">Approved</option>
              <option value="Revision Required">Revision Required</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Submission Date
            </label>
            <Input type="date" {...register("submissionDate")} />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Attachment / External Link
          </label>
          <Input
            type="url"
            placeholder="https://figma.com/..., https://dropbox.com/..., or file link"
            {...register("fileUrl")}
          />
          <p className="text-[11px] text-slate-400">
            Provide a cloud link (Figma, Google Drive, Dropbox, GitHub PR) for easy review.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Notes / Review Comments
          </label>
          <Textarea
            rows={2}
            placeholder="Included components, version change notes, feedback..."
            {...register("description")}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Client Feedback / Review Notes
          </label>
          <Textarea
            rows={2}
            placeholder="Optional client feedback or revision notes..."
            {...register("feedback")}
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
              ? "Update Deliverable"
              : "Add Deliverable"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
