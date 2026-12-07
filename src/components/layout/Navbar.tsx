"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Search,
  Calendar,
  X,
  ArrowRight,
  ChevronDown,
  Settings,
  BarChart3,
  Briefcase,
  LogOut,
} from "lucide-react";
import { NotificationDropdown } from "./NotificationDropdown";
import { CommandMenu } from "./CommandMenu";
import { useUserProfile } from "@/lib/userProfile";
import { invalidateCache } from "@/lib/cache";
import { getRouteMeta } from "@/lib/routeConfig";

interface NavbarProps {
  onOpenMobileMenu: () => void;
}

export function Navbar({ onOpenMobileMenu }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, initials } = useUserProfile();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isMobileSearchOpen, setIsMobileSearchOpen] = React.useState(false);
  const [isCommandOpen, setIsCommandOpen] = React.useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = React.useState(false);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const profileMenuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const pageInfo = React.useMemo(() => getRouteMeta(pathname), [pathname]);

  const today = React.useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(new Date()),
    []
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      searchInputRef.current?.focus();
      return;
    }
    setIsMobileSearchOpen(false);
    router.push(`/projects?search=${encodeURIComponent(trimmed)}`);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    searchInputRef.current?.focus();
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-between px-4 md:px-8 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 lg:hidden transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 leading-tight truncate">
              {pageInfo.title}
            </h1>
            <p className="text-xs text-slate-500 hidden sm:block truncate">
              {pageInfo.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
          <form
            role="search"
            aria-label="Global project search"
            onSubmit={handleSearchSubmit}
            className="relative hidden sm:flex items-center w-64 md:w-80"
          >
            <label htmlFor="global-project-search" className="sr-only">
              Search projects (Press Ctrl+K to focus)
            </label>
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="global-project-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects... (Ctrl+K)"
              className="h-9 w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-20 text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-colors duration-150"
            />
            <div className="absolute right-1.5 flex items-center gap-1">
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/80 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-colors"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Search projects"
                className="inline-flex h-6 items-center gap-1 rounded-md bg-indigo-600 px-2 text-xs font-semibold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 transition-colors"
              >
                <span>Go</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </form>

          <button
            type="button"
            onClick={() => {
              setIsMobileSearchOpen((prev) => !prev);
              setTimeout(() => searchInputRef.current?.focus(), 0);
            }}
            aria-label={isMobileSearchOpen ? "Close search" : "Open search"}
            aria-expanded={isMobileSearchOpen}
            className="flex sm:hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            {isMobileSearchOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <div className="hidden lg:flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
            <Calendar className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>{today}</span>
          </div>

          <NotificationDropdown />

          <div className="relative pl-2 border-l border-slate-200" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => setIsProfileMenuOpen((prev) => !prev)}
              aria-expanded={isProfileMenuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 rounded-xl p-1 hover:bg-slate-100/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white font-bold text-xs shadow-sm ring-2 ring-indigo-50 shrink-0"
                aria-hidden="true"
              >
                {initials}
              </div>
              <div className="hidden md:flex flex-col text-left max-w-[130px]">
                <span className="text-xs font-bold text-slate-800 leading-tight truncate" title={profile.name}>
                  {profile.name}
                </span>
                <span className="text-[11px] text-slate-500 leading-none truncate mt-0.5" title={profile.title}>
                  {profile.title}
                </span>
              </div>
              <ChevronDown className="hidden md:block h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            </button>

            {isProfileMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl z-50"
              >
                <div className="px-3 py-2 border-b border-slate-100 mb-1">
                  <p className="text-xs font-semibold text-slate-900 truncate">{profile.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{profile.email}</p>
                </div>
                <Link
                  href="/projects"
                  role="menuitem"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  Projects
                </Link>
                <Link
                  href="/reports"
                  role="menuitem"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  Reports
                </Link>
                <Link
                  href="/settings"
                  role="menuitem"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Settings
                </Link>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={async () => {
                    setIsProfileMenuOpen(false);
                    await fetch("/api/auth/logout", { method: "POST" });
                    invalidateCache();
                    router.push("/login");
                    router.refresh();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {isMobileSearchOpen && (
        <div className="border-t border-slate-200 bg-slate-50/90 px-4 py-2.5 sm:hidden">
          <form
            role="search"
            aria-label="Mobile project search"
            onSubmit={handleSearchSubmit}
            className="relative flex items-center gap-2"
          >
            <label htmlFor="mobile-project-search" className="sr-only">
              Search projects
            </label>
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500"
                aria-hidden="true"
              />
              <input
                id="mobile-project-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                autoFocus
                className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-800"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <span>Search</span>
            </button>
          </form>
        </div>
      )}
      <CommandMenu open={isCommandOpen} onOpenChange={setIsCommandOpen} />
    </header>
  );
}
