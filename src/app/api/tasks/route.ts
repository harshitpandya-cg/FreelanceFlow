import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Task from "@backend/models/Task";
import Project from "@backend/models/Project";
import { updateProjectProgress } from "@backend/utils/projectProgress";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

const taskSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  project: z.string().min(1, "Project is required"),
  status: z.enum(["To Do", "In Progress", "Completed"]).default("To Do"),
  priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
  dueDate: z.string().optional().nullable(),
  description: z.string().optional().default(""),
});

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("project");
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const search = searchParams.get("search") || searchParams.get("q") || "";

    const query: Record<string, any> = { ownerId: userId };

    if (projectId) {
      query.project = projectId;
    }
    if (status) {
      query.status = status;
    }
    if (priority) {
      query.priority = priority;
    }
    if (search.trim()) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const tasks = await Task.find(query)
      .populate("project", "title status client")
      .sort({ dueDate: 1, createdAt: -1 })
      .lean();

    return successResponse(tasks);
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
    const validatedData = taskSchema.parse(body);

    const projectExists = await Project.findOne({ _id: validatedData.project, ownerId: userId });
    if (!projectExists) {
      return errorResponse("Associated project does not exist", 400);
    }

    const newTask = await Task.create({
      ...validatedData,
      ownerId: userId,
      dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
    });

    await updateProjectProgress(validatedData.project);

    const populated = await Task.findById(newTask._id).populate(
      "project",
      "title status client"
    );

    return successResponse(populated, "Task created successfully", 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const tasks = await Task.find({ ownerId: userId }, "project").lean();
    const projectIds = Array.from(
      new Set(tasks.map((t) => t.project?.toString()).filter(Boolean))
    );

    const deleteResult = await Task.deleteMany({ ownerId: userId });

    for (const projId of projectIds) {
      await updateProjectProgress(projId);
    }

    return successResponse(
      { deletedCount: deleteResult.deletedCount },
      "All tasks deleted successfully"
    );
  } catch (error) {
    return errorResponse(error);
  }
}
