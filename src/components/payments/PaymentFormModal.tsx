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
import { PaymentType, ClientType, ProjectType } from "@/types";

const paymentFormSchema = z.object({
  client: z.string().min(1, "Please select a client"),
  project: z.string().min(1, "Please select a project"),
  amount: z.coerce.number().min(0.01, "Amount must be greater than $0"),
  paymentDate: z.string().optional(),
  paymentMethod: z
    .enum([
      "Bank Transfer",
      "Credit Card",
      "PayPal",
      "Stripe",
      "Cash",
      "Crypto",
      "Other",
    ])
    .default("Bank Transfer"),
  notes: z.string().optional(),
});

type PaymentFormData = z.infer<typeof paymentFormSchema>;

interface PaymentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  paymentToEdit?: PaymentType | null;
  defaultClientId?: string;
  defaultProjectId?: string;
}

export function PaymentFormModal({
  isOpen,
  onClose,
  onSuccess,
  paymentToEdit,
  defaultClientId,
  defaultProjectId,
}: PaymentFormModalProps) {
  const isEditing = Boolean(paymentToEdit);
  const [clients, setClients] = React.useState<ClientType[]>([]);
  const [projects, setProjects] = React.useState<ProjectType[]>([]);
  const [isLoadingData, setIsLoadingData] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      client: defaultClientId || "",
      project: defaultProjectId || "",
      amount: 0,
      paymentDate: new Date().toISOString().split("T")[0],
      paymentMethod: "Bank Transfer",
      notes: "",
    },
  });

  const selectedClient = watch("client");

  React.useEffect(() => {
    if (!isOpen) return;
    setIsLoadingData(true);
    Promise.all([
      fetch("/api/clients").then((r) => r.json()),
      fetch("/api/projects").then((r) => r.json()),
    ])
      .then(([clientsRes, projectsRes]) => {
        if (clientsRes.success) setClients(clientsRes.data);
        if (projectsRes.success) setProjects(projectsRes.data);
      })
      .catch(console.error)
      .finally(() => setIsLoadingData(false));
  }, [isOpen]);

  const filteredProjects = React.useMemo(() => {
    if (!selectedClient) return projects;
    return projects.filter((p) => {
      const cId = typeof p.client === "object" ? (p.client as any)._id : p.client;
      return cId === selectedClient;
    });
  }, [projects, selectedClient]);

  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const projId = e.target.value;
    setValue("project", projId);
    const found = projects.find((p) => p._id === projId);
    if (found) {
      const cId = typeof found.client === "object" ? (found.client as any)._id : found.client;
      if (cId) setValue("client", cId);
    }
  };

  React.useEffect(() => {
    if (paymentToEdit) {
      const cId =
        typeof paymentToEdit.client === "object"
          ? (paymentToEdit.client as any)._id
          : paymentToEdit.client;
      const pId =
        typeof paymentToEdit.project === "object"
          ? (paymentToEdit.project as any)._id
          : paymentToEdit.project;

      const formatDateForInput = (d?: string) => {
        if (!d) return "";
        try {
          return new Date(d).toISOString().split("T")[0];
        } catch {
          return "";
        }
      };

      reset({
        client: cId || "",
        project: pId || "",
        amount: paymentToEdit.amount || 0,
        paymentDate: formatDateForInput(paymentToEdit.paymentDate),
        paymentMethod: paymentToEdit.paymentMethod || "Bank Transfer",
        notes: paymentToEdit.notes || "",
      });
    } else {
      reset({
        client: defaultClientId || "",
        project: defaultProjectId || "",
        amount: 0,
        paymentDate: new Date().toISOString().split("T")[0],
        paymentMethod: "Bank Transfer",
        notes: "",
      });
    }
  }, [paymentToEdit, defaultClientId, defaultProjectId, reset, isOpen]);

  const onSubmit = async (data: PaymentFormData) => {
    try {
      const url = isEditing
        ? `/api/payments/${paymentToEdit!._id}`
        : "/api/payments";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to record payment");
      }

      toast.success(
        isEditing
          ? "Payment updated successfully!"
          : "Payment recorded successfully!"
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
      title={isEditing ? "Edit Payment" : "Record Payment"}
      description={
        isEditing
          ? "Update payment transaction details."
          : "Log client payments received towards project milestones."
      }
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Project <span className="text-rose-500">*</span>
          </label>
          <Select
            {...register("project")}
            onChange={handleProjectChange}
            className={errors.project ? "border-rose-300 ring-rose-200" : ""}
          >
            <option value="">
              {isLoadingData ? "Loading projects..." : "-- Select Project --"}
            </option>
            {filteredProjects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} (${p.budget})
              </option>
            ))}
          </Select>
          {errors.project && (
            <p className="text-xs text-rose-500">{errors.project.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Client <span className="text-rose-500">*</span>
          </label>
          <Select
            {...register("client")}
            className={errors.client ? "border-rose-300 ring-rose-200" : ""}
          >
            <option value="">
              {isLoadingData ? "Loading clients..." : "-- Select Client --"}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Amount Received ($ USD) <span className="text-rose-500">*</span>
            </label>
            <Input
              type="number"
              step="0.01"
              placeholder="1000"
              {...register("amount")}
              className={errors.amount ? "border-rose-300 ring-rose-200" : ""}
            />
            {errors.amount && (
              <p className="text-xs text-rose-500">{errors.amount.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Payment Method
            </label>
            <Select {...register("paymentMethod")}>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Credit Card">Credit Card</option>
              <option value="PayPal">PayPal</option>
              <option value="Stripe">Stripe</option>
              <option value="Cash">Cash</option>
              <option value="Crypto">Crypto</option>
              <option value="Other">Other</option>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Payment Date
          </label>
          <Input type="date" {...register("paymentDate")} />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Reference / Memo / Notes
          </label>
          <Textarea
            rows={2}
            placeholder="Invoice #104, milestone 1 deposit, bank confirmation ref..."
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
              ? "Recording..."
              : isEditing
              ? "Update Record"
              : "Save Payment"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
