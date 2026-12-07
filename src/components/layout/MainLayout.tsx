"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const AUTH_ROUTES = ["/login", "/register", "/forgot-password", "/reset-password"];

interface NavigationContextValue {
  pendingHref: string | null;
  startNavigation: (href: string) => void;
}

const NavigationContext = React.createContext<NavigationContextValue>({
  pendingHref: null,
  startNavigation: () => {},
});

export function useNavigationState() {
  return React.useContext(NavigationContext);
}

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [isOpenMobile, setIsOpenMobile] = React.useState(false);
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const startNavigation = React.useCallback(
    (href: string) => {
      if (href === "/dashboard" && (pathname === "/dashboard" || pathname === "/")) {
        return;
      }
      if (pathname.startsWith(href)) {
        return;
      }
      setPendingHref(href);
    },
    [pathname]
  );

  if (AUTH_ROUTES.some((route) => pathname.startsWith(route))) {
    return <>{children}</>;
  }

  const isNavigating = Boolean(pendingHref && !pathname.startsWith(pendingHref));

  return (
    <NavigationContext.Provider value={{ pendingHref, startNavigation }}>
      <div className="min-h-screen bg-[#fafaf9] text-slate-800 font-sans antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2"
      >
        Skip to main content
      </a>

      <Sidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        isOpenMobile={isOpenMobile}
        setIsOpenMobile={setIsOpenMobile}
      />

      <div
        className={cn(
          "flex min-h-screen flex-col transition-[padding] duration-200 ease-out",
          isCollapsed ? "lg:pl-20" : "lg:pl-64"
        )}
      >
        <Navbar onOpenMobileMenu={() => setIsOpenMobile(true)} />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto focus:outline-none"
        >
          {isNavigating ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-8 w-44 rounded-lg" />
                  <Skeleton className="h-4 w-72 rounded-lg" />
                </div>
                <Skeleton className="h-10 w-32 rounded-xl" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Skeleton className="h-24 rounded-2xl" />
                <Skeleton className="h-24 rounded-2xl" />
                <Skeleton className="h-24 rounded-2xl" />
                <Skeleton className="h-24 rounded-2xl" />
              </div>
              <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
    </NavigationContext.Provider>
  );
}
