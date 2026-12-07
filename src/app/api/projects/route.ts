import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Project from "@backend/models/Project";
import Client from "@backend/models/Client";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

const projectSchema = z.object({
  title: z.string().min(1, "Project title is required"),
  description: z.string().optional().default(""),
  client: z.string().min(1, "Client is required"),
  budget: z.coerce.number().min(0, "Budget must be at least 0"),
  startDate: z.string().optional().nullable(),
  deadline: z.string().optional().nullable(),
  priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
  status: z
    .enum(["Planning", "In Progress", "On Hold", "Completed", "Cancelled"])
    .default("Planning"),
  progress: z.coerce.number().min(0).max(100).default(0),
});

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || searchParams.get("q") || "";
    const status = searchParams.get("status") || "";
    const priority = searchParams.get("priority") || "";
    const clientId = searchParams.get("client") || "";

    const query: Record<string, any> = { ownerId: userId };

    if (search.trim()) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (status) {
      query.status = status;
    }

    if (priority) {
      query.priority = priority;
    }

    if (clientId) {
      query.client = clientId;
    }

    const projects = await Project.find(query)
      .populate("client", "fullName email companyName")
      .sort({ createdAt: -1 })
      .lean();

    return successResponse(projects);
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
    const validatedData = projectSchema.parse(body);

    const clientExists = await Client.findOne({ _id: validatedData.client, ownerId: userId });
    if (!clientExists) {
      return errorResponse("Selected client does not exist", 400);
    }

    const newProject = await Project.create({
      ...validatedData,
      ownerId: userId,
      startDate: validatedData.startDate ? new Date(validatedData.startDate) : null,
      deadline: validatedData.deadline ? new Date(validatedData.deadline) : null,
    });

    const populated = await Project.findById(newProject._id).populate(
      "client",
      "fullName email companyName"
    );

    return successResponse(populated, "Project created successfully", 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}
