import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import ProjectTemplate from "@backend/models/ProjectTemplate";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

const templateSchema = z.object({
  name: z.string().min(1, "Template name is required"),
  description: z.string().optional().default(""),
  priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
  suggestedDurationDays: z.coerce.number().min(1).default(30),
  defaultTasks: z
    .array(
      z.object({
        title: z.string().min(1),
        priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
      })
    )
    .optional()
    .default([]),
  defaultDeliverables: z
    .array(
      z.object({
        title: z.string().min(1),
        description: z.string().optional().default(""),
      })
    )
    .optional()
    .default([]),
});

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const templates = await ProjectTemplate.find({ ownerId: userId }).sort({ createdAt: -1 }).lean();
    return successResponse(templates);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const body = await request.json();
    const parsed = templateSchema.parse(body);

    const template = await ProjectTemplate.create({
      ownerId: userId,
      ...parsed,
    });

    return successResponse(template, "Template saved", 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}
