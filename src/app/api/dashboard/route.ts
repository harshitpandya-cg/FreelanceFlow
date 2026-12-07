import { NextRequest } from "next/server";
import connectToDatabase from "@backend/config/db";
import Client from "@backend/models/Client";
import Project from "@backend/models/Project";
import Payment from "@backend/models/Payment";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();

    const [clientsCount, projects, payments] = await Promise.all([
      Client.countDocuments({ ownerId: userId }),
      Project.find({ ownerId: userId }).populate("client", "fullName companyName").sort({ createdAt: -1 }).lean(),
      Payment.find({ ownerId: userId })
        .populate("client", "fullName companyName")
        .populate("project", "title")
        .sort({ paymentDate: -1 })
        .lean(),
    ]);

    const activeProjects = projects.filter(
      (p) => p.status === "In Progress" || p.status === "Planning"
    ).length;

    const completedProjects = projects.filter((p) => p.status === "Completed").length;

    const totalEarnings = payments.reduce((acc, p) => acc + (p.amount || 0), 0);
    const totalProjectBudgets = projects.reduce((acc, p) => acc + (p.budget || 0), 0);
    const pendingPayments = Math.max(0, totalProjectBudgets - totalEarnings);

    const statusCounts: Record<string, number> = {
      Planning: 0,
      "In Progress": 0,
      "On Hold": 0,
      Completed: 0,
      Cancelled: 0,
    };
    projects.forEach((p) => {
      if (statusCounts[p.status] !== undefined) {
        statusCounts[p.status]++;
      }
    });

    const projectStatusDistribution = Object.entries(statusCounts)
      .map(([name, value]) => ({ name, value }))
      .filter((item) => item.value > 0);

    const monthsMap: Record<string, number> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = d.toLocaleString("default", { month: "short", year: "2-digit" });
      monthsMap[monthKey] = 0;
    }

    payments.forEach((payment) => {
      const pDate = new Date(payment.paymentDate);
      const key = pDate.toLocaleString("default", { month: "short", year: "2-digit" });
      if (monthsMap[key] !== undefined) {
        monthsMap[key] += payment.amount || 0;
      }
    });

    const revenueOverview = Object.entries(monthsMap).map(([month, earnings]) => ({
      month,
      earnings,
    }));

    const upcomingDeadlines = projects
      .filter((p) => p.deadline && p.status !== "Completed" && p.status !== "Cancelled")
      .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
      .slice(0, 5)
      .map((p) => ({
        _id: p._id,
        title: p.title,
        deadline: p.deadline,
        status: p.status,
        clientName: (p.client as any)?.fullName || (p.client as any)?.companyName || "Client",
      }));

    const recentProjects = projects.slice(0, 5);

    const recentPayments = payments.slice(0, 5);

    return successResponse({
      totalClients: clientsCount,
      activeProjects,
      completedProjects,
      pendingPayments,
      totalEarnings,
      revenueOverview,
      projectStatusDistribution,
      upcomingDeadlines,
      recentProjects,
      recentPayments,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
