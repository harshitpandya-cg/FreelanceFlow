import { NextRequest } from "next/server";
import { seedDatabase } from "@backend/utils/seed";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    const stats = await seedDatabase(userId);
    return successResponse(
      stats,
      `Database seeded successfully with ${stats.clients} clients, ${stats.projects} projects, ${stats.tasks} tasks, and ${stats.payments} payments.`
    );
  } catch (error) {
    return errorResponse(error);
  }
}
