import { NextRequest } from "next/server";
import connectToDatabase from "@backend/config/db";
import Project from "@backend/models/Project";
import Task from "@backend/models/Task";
import Deliverable from "@backend/models/Deliverable";
import Payment from "@backend/models/Payment";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

export interface AppNotification {
  id: string;
  type: "deadline" | "overdue" | "payment" | "deliverable" | "task";
  title: string;
  message: string;
  link: string;
  timestamp: string;
  severity: "high" | "medium" | "low" | "info";
  isRead?: boolean;
}

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();

    const now = new Date();
    const inTwoWeeks = new Date();
    inTwoWeeks.setDate(now.getDate() + 14);

    const [projects, tasks, deliverables, payments] = await Promise.all([
      Project.find({ ownerId: userId }).populate("client", "fullName companyName").sort({ deadline: 1 }).lean(),
      Task.find({ ownerId: userId }).populate("project", "title").sort({ dueDate: 1 }).lean(),
      Deliverable.find({ ownerId: userId }).populate("project", "title").sort({ updatedAt: -1 }).lean(),
      Payment.find({ ownerId: userId }).populate("client", "fullName companyName").populate("project", "title").sort({ paymentDate: -1 }).limit(3).lean(),
    ]);

    const notifications: AppNotification[] = [];

    tasks.forEach((t) => {
      if (t.dueDate && new Date(t.dueDate) < now && t.status !== "Completed") {
        const projTitle = typeof t.project === "object" ? (t.project as any)?.title : "Project";
        const projId = typeof t.project === "object" ? (t.project as any)?._id : t.project;
        notifications.push({
          id: `task-overdue-${t._id}`,
          type: "overdue",
          title: "Overdue Task",
          message: `"${t.title}" in ${projTitle} is past its deadline.`,
          link: projId ? `/projects/${projId}` : "/tasks",
          timestamp: t.dueDate ? new Date(t.dueDate).toISOString() : new Date().toISOString(),
          severity: "high",
        });
      }
    });

    projects.forEach((p) => {
      if (p.deadline && p.status !== "Completed" && p.status !== "Cancelled") {
        const d = new Date(p.deadline);
        if (d >= now && d <= inTwoWeeks) {
          const daysLeft = Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
          const clientName = typeof p.client === "object" ? (p.client as any)?.fullName : "Client";
          notifications.push({
            id: `proj-deadline-${p._id}`,
            type: "deadline",
            title: "Upcoming Project Deadline",
            message: `"${p.title}" for ${clientName} is due in ${daysLeft} day${daysLeft > 1 ? "s" : ""}.`,
            link: `/projects/${p._id}`,
            timestamp: d.toISOString(),
            severity: daysLeft <= 3 ? "high" : "medium",
          });
        }
      }
    });

    deliverables.forEach((deliv) => {
      const projTitle = typeof deliv.project === "object" ? (deliv.project as any)?.title : "Project";
      const projId = typeof deliv.project === "object" ? (deliv.project as any)?._id : deliv.project;

      if (deliv.status === "Revision Required") {
        notifications.push({
          id: `deliv-revision-${deliv._id}`,
          type: "deliverable",
          title: "Revision Requested",
          message: `Deliverable "${deliv.title}" requires revisions for ${projTitle}.`,
          link: projId ? `/projects/${projId}` : "/projects",
          timestamp: deliv.updatedAt?.toISOString() || new Date().toISOString(),
          severity: "high",
        });
      } else if (deliv.status === "Submitted") {
        notifications.push({
          id: `deliv-submitted-${deliv._id}`,
          type: "deliverable",
          title: "Deliverable Awaiting Approval",
          message: `"${deliv.title}" was submitted and is pending client sign-off.`,
          link: projId ? `/projects/${projId}` : "/projects",
          timestamp: deliv.updatedAt?.toISOString() || new Date().toISOString(),
          severity: "medium",
        });
      }
    });

    payments.slice(0, 3).forEach((p) => {
      const clientName = typeof p.client === "object" ? (p.client as any)?.fullName : "Client";
      notifications.push({
        id: `payment-rec-${p._id}`,
        type: "payment",
        title: "Payment Received",
        message: `Collected $${p.amount.toLocaleString()} from ${clientName} via ${p.paymentMethod}.`,
        link: "/payments",
        timestamp: p.paymentDate?.toISOString() || p.createdAt?.toISOString() || new Date().toISOString(),
        severity: "low",
      });
    });

    return successResponse(notifications);
  } catch (error) {
    return errorResponse(error);
  }
}
