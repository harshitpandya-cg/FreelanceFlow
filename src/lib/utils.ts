import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatDate(dateStr?: string | Date | null): string {
  if (!dateStr) return "N/A";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "N/A";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function getStatusBadgeVariant(status: string): {
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  switch (status) {
    case "Completed":
    case "Approved":
      return {
        bg: "bg-emerald-50/90",
        text: "text-emerald-700",
        border: "border-emerald-200/80",
        dot: "bg-emerald-500",
      };
    case "In Progress":
    case "Submitted":
      return {
        bg: "bg-blue-50/90",
        text: "text-blue-700",
        border: "border-blue-200/80",
        dot: "bg-blue-500",
      };
    case "Planning":
    case "Pending":
      return {
        bg: "bg-amber-50/90",
        text: "text-amber-700",
        border: "border-amber-200/80",
        dot: "bg-amber-500",
      };
    case "On Hold":
    case "Revision Required":
      return {
        bg: "bg-purple-50/90",
        text: "text-purple-700",
        border: "border-purple-200/80",
        dot: "bg-purple-500",
      };
    case "Cancelled":
      return {
        bg: "bg-rose-50/90",
        text: "text-rose-700",
        border: "border-rose-200/80",
        dot: "bg-rose-500",
      };
    default:
      return {
        bg: "bg-slate-50",
        text: "text-slate-700",
        border: "border-slate-200",
        dot: "bg-slate-400",
      };
  }
}

export function getPriorityBadgeVariant(priority: string): {
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  switch (priority) {
    case "High":
      return {
        bg: "bg-rose-50/90",
        text: "text-rose-700",
        border: "border-rose-200/80",
        dot: "bg-rose-500",
      };
    case "Medium":
      return {
        bg: "bg-amber-50/90",
        text: "text-amber-700",
        border: "border-amber-200/80",
        dot: "bg-amber-500",
      };
    case "Low":
      return {
        bg: "bg-slate-50",
        text: "text-slate-600",
        border: "border-slate-200",
        dot: "bg-slate-400",
      };
    default:
      return {
        bg: "bg-slate-50",
        text: "text-slate-600",
        border: "border-slate-200",
        dot: "bg-slate-400",
      };
  }
}
