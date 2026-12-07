export interface RouteMeta {
  prefix: string;
  title: string;
  subtitle: string;
}

export const ROUTE_META: RouteMeta[] = [
  { prefix: "/dashboard", title: "Overview", subtitle: "Business performance and active projects" },
  { prefix: "/clients", title: "Clients", subtitle: "Manage client relationships and contacts" },
  { prefix: "/projects", title: "Projects", subtitle: "Track deliverables, milestones, and budgets" },
  { prefix: "/tasks", title: "Tasks", subtitle: "Track action items and project deadlines" },
  { prefix: "/deliverables", title: "Deliverables", subtitle: "Manage client handoffs and review status" },
  { prefix: "/payments", title: "Payments", subtitle: "Track invoices and income" },
  { prefix: "/invoices", title: "Invoices", subtitle: "Generate invoices, track balances, and export PDFs" },
  { prefix: "/time", title: "Time Tracking", subtitle: "Server-synced timer and billable hours" },
  { prefix: "/expenses", title: "Expenses", subtitle: "Track business expenses and project costs" },
  { prefix: "/calendar", title: "Calendar", subtitle: "Deadlines, milestones, and custom events" },
  { prefix: "/reports", title: "Reports", subtitle: "Revenue analysis and project metrics" },
  { prefix: "/settings", title: "Settings", subtitle: "Profile and workspace preferences" },
];

export function getRouteMeta(pathname: string): { title: string; subtitle: string } {
  if (pathname === "/") {
    return ROUTE_META[0];
  }
  const match = ROUTE_META.find((r) => pathname.startsWith(r.prefix));
  return match || { title: "FreelanceFlow", subtitle: "Freelance management workspace" };
}
