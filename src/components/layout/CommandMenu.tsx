"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  CheckSquare,
  PackageCheck,
  CreditCard,
  BarChart3,
  Settings,
  Plus,
  Search,
  X,
} from "lucide-react";

interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  const navigate = (href: string) => {
    onOpenChange(false);
    setSearch("");
    router.push(href);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 backdrop-blur-sm pt-[12vh] px-4"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Command className="w-full" shouldFilter={true}>
          <div className="flex items-center border-b border-slate-100 px-3.5">
            <Search className="mr-2.5 h-4 w-4 shrink-0 text-slate-400" />
            <Command.Input
              autoFocus
              value={search}
              onValueChange={setSearch}
              placeholder="Type a command or search..."
              className="flex h-12 w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close command menu"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center text-sm text-slate-500">
              No matching commands found.
            </Command.Empty>

            {search.trim() && (
              <Command.Group heading="Search" className="px-2 py-1.5 text-xs font-semibold text-slate-400">
                <Command.Item
                  value={`search-projects-${search}`}
                  onSelect={() => navigate(`/projects?search=${encodeURIComponent(search.trim())}`)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
                >
                  <Search className="h-4 w-4 text-indigo-500" />
                  <span>Search projects for &ldquo;{search.trim()}&rdquo;</span>
                </Command.Item>
                <Command.Item
                  value={`search-clients-${search}`}
                  onSelect={() => navigate(`/clients?search=${encodeURIComponent(search.trim())}`)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
                >
                  <Users className="h-4 w-4 text-indigo-500" />
                  <span>Search clients for &ldquo;{search.trim()}&rdquo;</span>
                </Command.Item>
              </Command.Group>
            )}

            <Command.Group heading="Navigation" className="px-2 py-1.5 text-xs font-semibold text-slate-400">
              <Command.Item
                onSelect={() => navigate("/dashboard")}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Overview</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/clients")}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
              >
                <Users className="h-4 w-4" />
                <span>Clients</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/projects")}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
              >
                <Briefcase className="h-4 w-4" />
                <span>Projects</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/tasks")}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
              >
                <CheckSquare className="h-4 w-4" />
                <span>Tasks</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/deliverables")}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
              >
                <PackageCheck className="h-4 w-4" />
                <span>Deliverables</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/payments")}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
              >
                <CreditCard className="h-4 w-4" />
                <span>Payments</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/reports")}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
              >
                <BarChart3 className="h-4 w-4" />
                <span>Reports</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/settings")}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
              >
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Quick Actions" className="px-2 py-1.5 text-xs font-semibold text-slate-400">
              <Command.Item
                onSelect={() => navigate("/projects?new=1")}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
              >
                <Plus className="h-4 w-4 text-indigo-600" />
                <span>Create New Project</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/clients?new=1")}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
              >
                <Plus className="h-4 w-4 text-indigo-600" />
                <span>Add New Client</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/tasks?new=1")}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
              >
                <Plus className="h-4 w-4 text-indigo-600" />
                <span>Add New Task</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/payments?new=1")}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-700"
              >
                <Plus className="h-4 w-4 text-indigo-600" />
                <span>Record Payment</span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
