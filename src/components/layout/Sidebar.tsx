"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  CheckSquare,
  PackageCheck,
  CreditCard,
  FileText,
  Clock,
  Receipt,
  Calendar,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUserProfile } from "@/lib/userProfile";
import { useNavigationState } from "./MainLayout";

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  isOpenMobile: boolean;
  setIsOpenMobile: (open: boolean) => void;
}

const navItems = [
  {
    name: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Clients",
    href: "/clients",
    icon: Users,
  },
  {
    name: "Projects",
    href: "/projects",
    icon: Briefcase,
  },
  {
    name: "Tasks",
    href: "/tasks",
    icon: CheckSquare,
  },
  {
    name: "Deliverables",
    href: "/deliverables",
    icon: PackageCheck,
  },
  {
    name: "Payments",
    href: "/payments",
    icon: CreditCard,
  },
  {
    name: "Invoices",
    href: "/invoices",
    icon: FileText,
  },
  {
    name: "Time",
    href: "/time",
    icon: Clock,
  },
  {
    name: "Expenses",
    href: "/expenses",
    icon: Receipt,
  },
  {
    name: "Calendar",
    href: "/calendar",
    icon: Calendar,
  },
  {
    name: "Reports",
    href: "/reports",
    icon: BarChart3,
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

export function Sidebar({
  isCollapsed,
  setIsCollapsed,
  isOpenMobile,
  setIsOpenMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, initials } = useUserProfile();
  const { pendingHref, startNavigation } = useNavigationState();

  const activePath = pendingHref ?? pathname;

  const isRouteActive = (href: string) => {
    if (href === "/dashboard") {
      return activePath === "/dashboard" || activePath === "/";
    }
    return activePath.startsWith(href);
  };

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsOpenMobile(false)}
        />
      )}

      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-40 flex flex-col border-r border-slate-200/90 bg-white transition-[width,transform] duration-200 ease-out",
          isCollapsed ? "lg:w-20" : "lg:w-64",
          isOpenMobile
            ? "translate-x-0 w-64 shadow-2xl"
            : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 overflow-hidden group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            onClick={() => setIsOpenMobile(false)}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl overflow-hidden bg-white shadow-sm border border-slate-200/80 group-hover:scale-105 transition-transform p-0.5">
              <Image
                src="/logo/5.png"
                alt="FreelanceFlow Logo"
                width={36}
                height={36}
                className="h-full w-full object-contain rounded-lg"
                priority
              />
            </div>
            {(!isCollapsed || isOpenMobile) && (
              <div className="flex flex-col">
                <span className="text-base font-bold tracking-tight text-slate-900 leading-tight">
                  FreelanceFlow
                </span>
                <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">
                  Workspace
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-colors"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!isCollapsed}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {navItems.map((item) => {
              const active = isRouteActive(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onMouseEnter={() => router.prefetch(item.href)}
                  onFocus={() => router.prefetch(item.href)}
                  onPointerDown={() => startNavigation(item.href)}
                  onClick={() => {
                    startNavigation(item.href);
                    setIsOpenMobile(false);
                  }}
                  aria-current={active ? "page" : undefined}
                  aria-label={isCollapsed && !isOpenMobile ? item.name : undefined}
                  className={cn(
                    "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
                    active
                      ? "bg-gradient-to-r from-indigo-50/90 to-indigo-50/40 text-indigo-700 font-semibold"
                      : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900",
                    isCollapsed && !isOpenMobile ? "justify-center px-0" : ""
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  {active && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-indigo-600" aria-hidden="true" />
                  )}

                  <Icon
                    className={cn(
                      "h-5 w-5 shrink-0 transition-colors duration-150",
                      active
                        ? "text-indigo-600"
                        : "text-slate-500 group-hover:text-slate-700"
                    )}
                    aria-hidden="true"
                  />
                  {(!isCollapsed || isOpenMobile) ? (
                    <span className="truncate">{item.name}</span>
                  ) : (
                    <span className="pointer-events-none absolute left-full ml-3 hidden whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-white shadow-lg group-hover:block z-50">
                      {item.name}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-slate-100 p-3">
          <div
            className={cn(
              "flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50/80 cursor-default",
              isCollapsed && !isOpenMobile ? "justify-center p-1" : ""
            )}
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-100 to-indigo-50 text-indigo-700 font-bold text-xs border border-indigo-200 shadow-sm" aria-hidden="true">
              {initials}
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            {(!isCollapsed || isOpenMobile) && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800 leading-none" title={profile.name}>
                  {profile.name}
                </p>
                <p className="truncate text-xs text-slate-500 mt-1" title={profile.title}>
                  {profile.title}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
