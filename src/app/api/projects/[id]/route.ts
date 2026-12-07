import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Project from "@backend/models/Project";
import Task from "@backend/models/Task";
import Deliverable from "@backend/models/Deliverable";
import Payment from "@backend/models/Payment";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

const updateProjectSchema = z.object({
  title: z.string().min(1, "Project title is required").optional(),
  description: z.string().optional(),
  client: z.string().optional(),
  budget: z.coerce.number().min(0).optional(),
  startDate: z.string().optional().nullable(),
  deadline: z.string().optional().nullable(),
  priority: z.enum(["Low", "Medium", "High"]).optional(),
  status: z
    .enum(["Planning", "In Progress", "On Hold", "Completed", "Cancelled"])
    .optional(),
  progress: z.coerce.number().min(0).max(100).optional(),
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

    const [project, tasks, deliverables, payments] = await Promise.all([
      Project.findOne({ _id: id, ownerId: userId }).populate("client").lean(),
      Task.find({ project: id, ownerId: userId }).sort({ createdAt: -1 }).lean(),
      Deliverable.find({ project: id, ownerId: userId }).sort({ createdAt: -1 }).lean(),
      Payment.find({ project: id, ownerId: userId }).sort({ paymentDate: -1 }).lean(),
    ]);

    if (!project) {
      return errorResponse("Project not found", 404);
    }

    const totalPaid = payments.reduce((acc, p) => acc + (p.amount || 0), 0);
    const balance = Math.max(0, (project.budget || 0) - totalPaid);

    return successResponse({
      ...project,
      tasks,
      deliverables,
      payments,
      totalPaid,
      outstandingBalance: balance,
    });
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
    const validatedData = updateProjectSchema.parse(body);

    const updatePayload: Record<string, any> = { ...validatedData };
    if (validatedData.startDate !== undefined) {
      updatePayload.startDate = validatedData.startDate
        ? new Date(validatedData.startDate)
        : null;
    }
    if (validatedData.deadline !== undefined) {
      updatePayload.deadline = validatedData.deadline
        ? new Date(validatedData.deadline)
        : null;
    }

    const updatedProject = await Project.findOneAndUpdate(
      { _id: id, ownerId: userId },
      updatePayload,
      {
        new: true,
        runValidators: true,
      }
    ).populate("client", "fullName email companyName");

    if (!updatedProject) {
      return errorResponse("Project not found", 404);
    }

    return successResponse(updatedProject, "Project updated successfully");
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

    const deletedProject = await Project.findOneAndDelete({ _id: id, ownerId: userId });
    if (!deletedProject) {
      return errorResponse("Project not found", 404);
    }

    await Promise.all([
      Task.deleteMany({ project: id, ownerId: userId }),
      Deliverable.deleteMany({ project: id, ownerId: userId }),
      Payment.deleteMany({ project: id, ownerId: userId }),
    ]);

    return successResponse(null, "Project and related items deleted successfully");
  } catch (error) {
    return errorResponse(error);
  }
}
