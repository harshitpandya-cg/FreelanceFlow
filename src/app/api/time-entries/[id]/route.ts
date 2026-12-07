import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import TimeEntry from "@backend/models/TimeEntry";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

const actionSchema = z.object({
  action: z.enum(["pause", "resume", "stop"]),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const body = await request.json();
    const { action } = actionSchema.parse(body);

    const entry = await TimeEntry.findOne({ _id: params.id, ownerId: userId });
    if (!entry) return errorResponse("Time entry not found", 404);

    const now = new Date();

    if (action === "pause" || action === "stop") {
      if (entry.isRunning && entry.startedAt) {
        const elapsed = Math.max(0, Math.floor((now.getTime() - entry.startedAt.getTime()) / 1000));
        entry.accumulatedSeconds += elapsed;
      }
      entry.isRunning = false;
      entry.pausedAt = now;
      entry.startedAt = null;
      await entry.save();
    } else if (action === "resume") {
      const otherRunning = await TimeEntry.findOne({
        ownerId: userId,
        isRunning: true,
        _id: { $ne: entry._id },
      });
      if (otherRunning) {
        return errorResponse("Another timer is already running", 409);
      }
      entry.isRunning = true;
      entry.startedAt = now;
      entry.pausedAt = null;
      await entry.save();
    }

    const populated = await TimeEntry.findById(entry._id).populate("project", "title");
    return successResponse(populated, `Timer ${action}d`);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const deleted = await TimeEntry.findOneAndDelete({ _id: params.id, ownerId: userId });
    if (!deleted) return errorResponse("Time entry not found", 404);

    return successResponse(null, "Time entry deleted");
  } catch (error) {
    return errorResponse(error);
  }
}
