import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Client from "@backend/models/Client";
import Project from "@backend/models/Project";
import Payment from "@backend/models/Payment";
import Task from "@backend/models/Task";
import Deliverable from "@backend/models/Deliverable";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

const updateClientSchema = z.object({
  fullName: z.string().min(1, "Full name is required").optional(),
  email: z.string().email("Invalid email address").optional(),
  phone: z.string().optional(),
  companyName: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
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

    const [client, projects, payments] = await Promise.all([
      Client.findOne({ _id: id, ownerId: userId }).lean(),
      Project.find({ client: id, ownerId: userId }).sort({ createdAt: -1 }).lean(),
      Payment.find({ client: id, ownerId: userId }).lean(),
    ]);

    if (!client) {
      return errorResponse("Client not found", 404);
    }

    const totalBudget = projects.reduce((acc, p) => acc + (p.budget || 0), 0);
    const totalPaid = payments.reduce((acc, p) => acc + (p.amount || 0), 0);
    const outstandingBalance = Math.max(0, totalBudget - totalPaid);

    return successResponse({
      ...client,
      projects,
      totalBudget,
      totalPaid,
      outstandingBalance,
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
    const validatedData = updateClientSchema.parse(body);

    const updatedClient = await Client.findOneAndUpdate(
      { _id: id, ownerId: userId },
      validatedData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedClient) {
      return errorResponse("Client not found", 404);
    }

    return successResponse(updatedClient, "Client updated successfully");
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

    const deletedClient = await Client.findOneAndDelete({ _id: id, ownerId: userId });
    if (!deletedClient) {
      return errorResponse("Client not found", 404);
    }

    const clientProjects = await Project.find({ client: id, ownerId: userId }).select("_id");
    const projectIds = clientProjects.map((p) => p._id);

    await Promise.all([
      Project.deleteMany({ client: id, ownerId: userId }),
      Payment.deleteMany({ client: id, ownerId: userId }),
      Task.deleteMany({ project: { $in: projectIds }, ownerId: userId }),
      Deliverable.deleteMany({ project: { $in: projectIds }, ownerId: userId }),
    ]);

    return successResponse(null, "Client and associated records deleted successfully");
  } catch (error) {
    return errorResponse(error);
  }
}
