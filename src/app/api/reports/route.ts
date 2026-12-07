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
    const { searchParams } = new URL(request.url);
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");
    const statusParam = searchParams.get("status");

    const projectQuery: Record<string, any> = { ownerId: userId };
    if (statusParam && statusParam !== "all") {
      projectQuery.status = statusParam;
    }

    const paymentQuery: Record<string, any> = { ownerId: userId };
    if (startDateParam || endDateParam) {
      paymentQuery.paymentDate = {};
      if (startDateParam) {
        paymentQuery.paymentDate.$gte = new Date(startDateParam);
      }
      if (endDateParam) {
        const end = new Date(endDateParam);
        end.setHours(23, 59, 59, 999);
        paymentQuery.paymentDate.$lte = end;
      }
    }

    const [clients, projects, payments] = await Promise.all([
      Client.find({ ownerId: userId }).lean(),
      Project.find(projectQuery).populate("client", "fullName companyName").lean(),
      Payment.find(paymentQuery)
        .populate("client", "fullName companyName")
        .populate("project", "title budget")
        .sort({ paymentDate: 1 })
        .lean(),
    ]);

    const totalEarnings = payments.reduce((acc, p) => acc + (p.amount || 0), 0);
    const totalProjectBudgets = projects.reduce((acc, p) => acc + (p.budget || 0), 0);
    const outstandingPayments = Math.max(0, totalProjectBudgets - totalEarnings);

    const clientEarningsMap: Record<string, { name: string; earnings: number; count: number }> = {};
    clients.forEach((c) => {
      clientEarningsMap[c._id.toString()] = {
        name: c.companyName ? `${c.fullName} (${c.companyName})` : c.fullName,
        earnings: 0,
        count: 0,
      };
    });

    payments.forEach((p) => {
      const clientId = (p.client as any)?._id?.toString() || p.client?.toString();
      if (clientId && clientEarningsMap[clientId]) {
        clientEarningsMap[clientId].earnings += p.amount || 0;
        clientEarningsMap[clientId].count += 1;
      }
    });

    const clientEarnings = Object.values(clientEarningsMap)
      .filter((c) => c.earnings > 0)
      .sort((a, b) => b.earnings - a.earnings);

    const monthlyMap: Record<string, number> = {};
    payments.forEach((p) => {
      const date = new Date(p.paymentDate);
      const key = date.toLocaleString("default", { month: "short", year: "numeric" });
      monthlyMap[key] = (monthlyMap[key] || 0) + (p.amount || 0);
    });

    const monthlyRevenue = Object.entries(monthlyMap).map(([month, amount]) => ({
      month,
      amount,
    }));

    const statusMap: Record<string, number> = {
      Planning: 0,
      "In Progress": 0,
      "On Hold": 0,
      Completed: 0,
      Cancelled: 0,
    };
    projects.forEach((p) => {
      if (statusMap[p.status] !== undefined) {
        statusMap[p.status]++;
      }
    });

    const projectStatusDistribution = Object.entries(statusMap)
      .map(([name, value]) => ({ name, value }))
      .filter((i) => i.value > 0);

    return successResponse({
      totalEarnings,
      outstandingPayments,
      monthlyRevenue,
      clientEarnings,
      projectStatusDistribution,
      totalProjectsCount: projects.length,
      totalPaymentsCount: payments.length,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
