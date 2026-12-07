import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Deliverable from "@backend/models/Deliverable";
import Project from "@backend/models/Project";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

const deliverableSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().default(""),
  project: z.string().min(1, "Project is required"),
  submissionDate: z.string().optional().nullable(),
  fileUrl: z.string().optional().default(""),
  status: z
    .enum(["Pending", "Submitted", "Approved", "Revision Required"])
    .default("Pending"),
  feedback: z.string().optional().default(""),
});

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("project");
    const status = searchParams.get("status");

    const query: Record<string, any> = { ownerId: userId };
    if (projectId) {
      query.project = projectId;
    }
    if (status) {
      query.status = status;
    }

    const deliverables = await Deliverable.find(query)
      .populate("project", "title status client")
      .sort({ createdAt: -1 });

    return successResponse(deliverables);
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
    const validatedData = deliverableSchema.parse(body);

    const projectExists = await Project.findOne({ _id: validatedData.project, ownerId: userId });
    if (!projectExists) {
      return errorResponse("Associated project does not exist", 400);
    }

    const newDeliverable = await Deliverable.create({
      ...validatedData,
      ownerId: userId,
      submissionDate: validatedData.submissionDate
        ? new Date(validatedData.submissionDate)
        : null,
    });

    const populated = await Deliverable.findById(newDeliverable._id).populate(
      "project",
      "title status client"
    );

    return successResponse(populated, "Deliverable created successfully", 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}
