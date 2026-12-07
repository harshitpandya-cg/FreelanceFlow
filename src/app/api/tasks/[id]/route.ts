import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Task from "@backend/models/Task";
import { updateProjectProgress } from "@backend/utils/projectProgress";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

const updateTaskSchema = z.object({
  title: z.string().min(1, "Task title is required").optional(),
  status: z.enum(["To Do", "In Progress", "Completed"]).optional(),
  priority: z.enum(["Low", "Medium", "High"]).optional(),
  dueDate: z.string().optional().nullable(),
  description: z.string().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const { id } = params;

    const task = await Task.findOne({ _id: id, ownerId: userId }).populate("project", "title status client");
    if (!task) {
      return errorResponse("Task not found", 404);
    }

    return successResponse(task);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const { id } = params;
    const body = await request.json();
    const validatedData = updateTaskSchema.parse(body);

    const updatePayload: Record<string, any> = { ...validatedData };
    if (validatedData.dueDate !== undefined) {
      updatePayload.dueDate = validatedData.dueDate
        ? new Date(validatedData.dueDate)
        : null;
    }

    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, ownerId: userId },
      updatePayload,
      {
        new: true,
        runValidators: true,
      }
    ).populate("project", "title status client");

    if (!updatedTask) {
      return errorResponse("Task not found", 404);
    }

    if (updatedTask.project) {
      const projId = typeof updatedTask.project === "object" ? (updatedTask.project as any)._id : updatedTask.project;
      await updateProjectProgress(projId.toString());
    }

    return successResponse(updatedTask, "Task updated successfully");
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
    const { id } = params;

    const task = await Task.findOne({ _id: id, ownerId: userId });
    if (!task) {
      return errorResponse("Task not found", 404);
    }

    const projectId = task.project?.toString();
    await Task.findOneAndDelete({ _id: id, ownerId: userId });

    if (projectId) {
      await updateProjectProgress(projectId);
    }

    return successResponse(null, "Task deleted successfully");
  } catch (error) {
    return errorResponse(error);
  }
}
