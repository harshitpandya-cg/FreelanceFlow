"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  Clock,
  AlertTriangle,
  DollarSign,
  FileText,
  CheckCircle2,
  X,
  CheckCheck,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

interface NotificationItem {
  id: string;
  type: "deadline" | "overdue" | "payment" | "deliverable" | "task";
  title: string;
  message: string;
  link: string;
  timestamp: string;
  severity: "high" | "medium" | "low" | "info";
  isRead?: boolean;
}

export function NotificationDropdown() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([]);
  const [readIds, setReadIds] = React.useState<Set<string>>(new Set());
  const [dismissedIds, setDismissedIds] = React.useState<Set<string>>(new Set());
  const [activeFilter, setActiveFilter] = React.useState<"all" | "deadlines" | "other">("all");
  const [isLoading, setIsLoading] = React.useState(false);

  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    try {
      const storedRead = localStorage.getItem("freelanceflow_read_notifications");
      if (storedRead) setReadIds(new Set(JSON.parse(storedRead)));

      const storedDismissed = localStorage.getItem("freelanceflow_dismissed_notifications");
      if (storedDismissed) setDismissedIds(new Set(JSON.parse(storedDismissed)));
    } catch {
    }
  }, []);

  const fetchNotifications = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/notifications");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setNotifications(json.data);
      }
    } catch {
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const visibleNotifications = React.useMemo(() => {
    return notifications
      .filter((item) => !dismissedIds.has(item.id))
      .filter((item) => {
        if (activeFilter === "deadlines") {
          return item.type === "deadline" || item.type === "overdue";
        }
        if (activeFilter === "other") {
          return item.type === "payment" || item.type === "deliverable" || item.type === "task";
        }
        return true;
      });
  }, [notifications, dismissedIds, activeFilter]);

  const unreadCount = React.useMemo(() => {
    return notifications
      .filter((item) => !dismissedIds.has(item.id))
      .filter((item) => !readIds.has(item.id)).length;
  }, [notifications, dismissedIds, readIds]);

  const markAllAsRead = () => {
    const newRead = new Set(readIds);
    visibleNotifications.forEach((n) => newRead.add(n.id));
    setReadIds(newRead);
    try {
      localStorage.setItem("freelanceflow_read_notifications", JSON.stringify(Array.from(newRead)));
    } catch {}
  };

  const markItemAsRead = (id: string) => {
    if (readIds.has(id)) return;
    const newRead = new Set(readIds);
    newRead.add(id);
    setReadIds(newRead);
    try {
      localStorage.setItem("freelanceflow_read_notifications", JSON.stringify(Array.from(newRead)));
    } catch {}
  };

  const dismissItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const newDismissed = new Set(dismissedIds);
    newDismissed.add(id);
    setDismissedIds(newDismissed);
    try {
      localStorage.setItem("freelanceflow_dismissed_notifications", JSON.stringify(Array.from(newDismissed)));
    } catch {}
  };

  const getNotificationIcon = (type: NotificationItem["type"], severity: NotificationItem["severity"]) => {
    switch (type) {
      case "overdue":
        return (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
            <AlertTriangle className="h-4 w-4" />
          </div>
        );
      case "deadline":
        return (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
            <Clock className="h-4 w-4" />
          </div>
        );
      case "payment":
        return (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <DollarSign className="h-4 w-4" />
          </div>
        );
      case "deliverable":
        return (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
            <FileText className="h-4 w-4" />
          </div>
        );
      default:
        return (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <CheckCircle2 className="h-4 w-4" />
          </div>
        );
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) fetchNotifications();
        }}
        className={cn(
          "relative rounded-xl p-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
          isOpen
            ? "bg-indigo-50 text-indigo-700 shadow-sm"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        )}
        title={unreadCount > 0 ? `${unreadCount} unread notifications` : "Notifications"}
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />

        {unreadCount > 0 ? (
          <span className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white animate-in zoom-in-75">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" aria-hidden="true" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl border border-slate-200/90 bg-white shadow-2xl z-50 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150 origin-top-right">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 bg-slate-50/60">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900 tracking-tight">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors"
                  title="Mark all as read"
                >
                  <CheckCheck className="h-3 w-3" />
                  <span>Mark read</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-2 border-b border-slate-100 bg-white">
            <button
              onClick={() => setActiveFilter("all")}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
                activeFilter === "all"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              )}
            >
              All ({visibleNotifications.length})
            </button>
            <button
              onClick={() => setActiveFilter("deadlines")}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
                activeFilter === "deadlines"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              )}
            >
              Deadlines
            </button>
            <button
              onClick={() => setActiveFilter("other")}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
                activeFilter === "other"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              )}
            >
              Finance & Assets
            </button>
          </div>

          <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100">
            {isLoading && visibleNotifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Loading notifications...
              </div>
            ) : visibleNotifications.length === 0 ? (
              <div className="p-8 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 mb-2.5">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold text-slate-800">All caught up!</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  No pending alerts or notifications at this time.
                </p>
              </div>
            ) : (
              visibleNotifications.map((item) => {
                const isRead = readIds.has(item.id);

                return (
                  <Link
                    key={item.id}
                    href={item.link}
                    onClick={() => {
                      markItemAsRead(item.id);
                      setIsOpen(false);
                    }}
                    className={cn(
                      "flex items-start gap-3 p-3.5 transition-colors relative group",
                      isRead ? "bg-white hover:bg-slate-50/80" : "bg-indigo-50/25 hover:bg-indigo-50/40"
                    )}
                  >
                    {!isRead && (
                      <span className="absolute left-1.5 top-5 h-1.5 w-1.5 rounded-full bg-indigo-600" />
                    )}

                    {getNotificationIcon(item.type, item.severity)}

                    <div className="min-w-0 flex-1 pr-4">
                      <div className="flex items-center justify-between gap-1">
                        <p
                          className={cn(
                            "text-xs font-bold truncate",
                            isRead ? "text-slate-700" : "text-slate-900"
                          )}
                        >
                          {item.title}
                        </p>
                        <span className="text-[10px] text-slate-400 shrink-0 font-medium">
                          {formatDate(item.timestamp)}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed line-clamp-2">
                        {item.message}
                      </p>
                    </div>

                    <button
                      onClick={(e) => dismissItem(item.id, e)}
                      className="opacity-0 group-hover:opacity-100 rounded-md p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 transition-all absolute right-2 top-3"
                      title="Dismiss notification"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </Link>
                );
              })
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50/60 p-2.5 text-center">
            <Link
              href="/tasks"
              onClick={() => setIsOpen(false)}
              className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 transition-colors inline-flex items-center gap-1"
            >
              <span>View All Tasks & Milestones</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
