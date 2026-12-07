import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import TimeEntry from "@backend/models/TimeEntry";
import Project from "@backend/models/Project";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

const createTimeEntrySchema = z.object({
  description: z.string().min(1, "Description is required"),
  project: z.string().optional().nullable(),
  billable: z.boolean().default(true),
  hourlyRate: z.coerce.number().min(0).default(0),
  mode: z.enum(["timer", "manual"]).default("timer"),
  accumulatedSeconds: z.coerce.number().min(0).default(0),
  entryDate: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const entries = await TimeEntry.find({ ownerId: userId })
      .populate("project", "title")
      .sort({ isRunning: -1, entryDate: -1, createdAt: -1 })
      .lean();

    return successResponse(entries);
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
    const parsed = createTimeEntrySchema.parse(body);

    if (parsed.project) {
      const proj = await Project.findOne({ _id: parsed.project, ownerId: userId });
      if (!proj) return errorResponse("Selected project does not exist", 400);
    }

    if (parsed.mode === "timer") {
      const existingRunning = await TimeEntry.findOne({ ownerId: userId, isRunning: true });
      if (existingRunning) {
        return errorResponse("A timer is already running. Pause or stop it first.", 409);
      }

      const entry = await TimeEntry.create({
        ownerId: userId,
        project: parsed.project || null,
        description: parsed.description,
        startedAt: new Date(),
        pausedAt: null,
        accumulatedSeconds: 0,
        isRunning: true,
        billable: parsed.billable,
        hourlyRate: parsed.hourlyRate,
        entryDate: parsed.entryDate ? new Date(parsed.entryDate) : new Date(),
      });

      const populated = await TimeEntry.findById(entry._id).populate("project", "title");
      return successResponse(populated, "Timer started", 201);
    }

    const entry = await TimeEntry.create({
      ownerId: userId,
      project: parsed.project || null,
      description: parsed.description,
      startedAt: null,
      pausedAt: null,
      accumulatedSeconds: parsed.accumulatedSeconds,
      isRunning: false,
      billable: parsed.billable,
      hourlyRate: parsed.hourlyRate,
      entryDate: parsed.entryDate ? new Date(parsed.entryDate) : new Date(),
    });

    const populated = await TimeEntry.findById(entry._id).populate("project", "title");
    return successResponse(populated, "Time entry logged", 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}
