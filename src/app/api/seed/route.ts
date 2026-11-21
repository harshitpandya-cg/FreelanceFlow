import { NextRequest } from "next/server";
import { seedDatabase } from "@backend/utils/seed";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";

export async function POST(request: NextRequest) {
  try {
    const stats = await seedDatabase();
    return successResponse(
      stats,
      `Database seeded successfully with ${stats.clients} clients, ${stats.projects} projects, ${stats.tasks} tasks, and ${stats.payments} payments.`
    );
  } catch (error) {
    return errorResponse(error);
  }
}
