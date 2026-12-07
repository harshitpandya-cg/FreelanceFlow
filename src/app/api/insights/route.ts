import { NextRequest } from "next/server";
import connectToDatabase from "@backend/config/db";
import Client from "@backend/models/Client";
import Project from "@backend/models/Project";
import Task from "@backend/models/Task";
import Payment from "@backend/models/Payment";
import Expense from "@backend/models/Expense";
import ActivityLog from "@backend/models/ActivityLog";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();

    const [clients, projects, tasks, payments, expenses, activities] = await Promise.all([
      Client.find({ ownerId: userId }).lean(),
      Project.find({ ownerId: userId }).lean(),
      Task.find({ ownerId: userId }).lean(),
      Payment.find({ ownerId: userId }).populate("client", "fullName").lean(),
      Expense.find({ ownerId: userId }).lean(),
      ActivityLog.find({ ownerId: userId }).sort({ createdAt: -1 }).limit(10).lean(),
    ]);

    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const netProfit = totalRevenue - totalExpenses;

    const completedTasks = tasks.filter((t) => t.status === "Completed").length;
    const taskCompletionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

    const clientTotals = new Map<string, { name: string; total: number }>();
    payments.forEach((p) => {
      const cName = typeof p.client === "object" && p.client ? (p.client as any).fullName : "Client";
      const cId = typeof p.client === "object" && p.client ? (p.client as any)._id?.toString() : String(p.client);
      const prev = clientTotals.get(cId) || { name: cName, total: 0 };
      prev.total += p.amount || 0;
      clientTotals.set(cId, prev);
    });
    const topClient = Array.from(clientTotals.values()).sort((a, b) => b.total - a.total)[0] || null;

    return successResponse({
      totalRevenue,
      totalExpenses,
      netProfit,
      taskCompletionRate,
      topClient,
      clientsCount: clients.length,
      projectsCount: projects.length,
      activities,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
