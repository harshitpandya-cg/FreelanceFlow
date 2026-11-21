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
import { ClientType } from "@/types";

const clientFormSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  companyName: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

type ClientFormData = z.infer<typeof clientFormSchema>;

interface ClientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  clientToEdit?: ClientType | null;
}

export function ClientFormModal({
  isOpen,
  onClose,
  onSuccess,
  clientToEdit,
}: ClientFormModalProps) {
  const isEditing = Boolean(clientToEdit);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClientFormData>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      companyName: "",
      address: "",
      notes: "",
    },
  });

  React.useEffect(() => {
    if (clientToEdit) {
      reset({
        fullName: clientToEdit.fullName || "",
        email: clientToEdit.email || "",
        phone: clientToEdit.phone || "",
        companyName: clientToEdit.companyName || "",
        address: clientToEdit.address || "",
        notes: clientToEdit.notes || "",
      });
    } else {
      reset({
        fullName: "",
        email: "",
        phone: "",
        companyName: "",
        address: "",
        notes: "",
      });
    }
  }, [clientToEdit, reset, isOpen]);

  const onSubmit = async (data: ClientFormData) => {
    try {
      const url = isEditing
        ? `/api/clients/${clientToEdit!._id}`
        : "/api/clients";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save client details");
      }

      toast.success(
        isEditing
          ? "Client updated successfully!"
          : "Client created successfully!"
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
      title={isEditing ? "Edit Client" : "Add New Client"}
      description={
        isEditing
          ? "Update contact and company information for this client."
          : "Enter the client profile details below to get started."
      }
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <Input
              placeholder="e.g. Sarah Jenkins"
              {...register("fullName")}
              className={errors.fullName ? "border-rose-300 ring-rose-200" : ""}
            />
            {errors.fullName && (
              <p className="text-xs text-rose-500">{errors.fullName.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <Input
              type="email"
              placeholder="sarah@example.com"
              {...register("email")}
              className={errors.email ? "border-rose-300 ring-rose-200" : ""}
            />
            {errors.email && (
              <p className="text-xs text-rose-500">{errors.email.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Phone Number
            </label>
            <Input
              placeholder="+1 (555) 000-0000"
              {...register("phone")}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Company Name
            </label>
            <Input
              placeholder="e.g. Acme Corp"
              {...register("companyName")}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Address / Location
          </label>
          <Input
            placeholder="e.g. 123 Market St, San Francisco, CA"
            {...register("address")}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Notes & Communication Preferences
          </label>
          <Textarea
            rows={3}
            placeholder="Important details, meeting schedule preferences, timezone, etc."
            {...register("notes")}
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
              ? "Update Client"
              : "Create Client"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
