import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Deliverable from "@backend/models/Deliverable";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";

const updateDeliverableSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  description: z.string().optional(),
  submissionDate: z.string().optional().nullable(),
  fileUrl: z.string().optional(),
  status: z
    .enum(["Pending", "Submitted", "Approved", "Revision Required"])
    .optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();
    const { id } = params;

    const deliverable = await Deliverable.findById(id).populate("project");
    if (!deliverable) {
      return errorResponse("Deliverable not found", 404);
    }

    return successResponse(deliverable);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();
    const { id } = params;
    const body = await request.json();
    const validatedData = updateDeliverableSchema.parse(body);

    const updatePayload: Record<string, any> = { ...validatedData };
    if (validatedData.submissionDate !== undefined) {
      updatePayload.submissionDate = validatedData.submissionDate
        ? new Date(validatedData.submissionDate)
        : null;
    }

    const updatedDeliverable = await Deliverable.findByIdAndUpdate(
      id,
      updatePayload,
      {
        new: true,
        runValidators: true,
      }
    ).populate("project", "title status client");

    if (!updatedDeliverable) {
      return errorResponse("Deliverable not found", 404);
    }

    return successResponse(updatedDeliverable, "Deliverable updated successfully");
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
    await connectToDatabase();
    const { id } = params;

    const deleted = await Deliverable.findByIdAndDelete(id);
    if (!deleted) {
      return errorResponse("Deliverable not found", 404);
    }

    return successResponse(null, "Deliverable deleted successfully");
  } catch (error) {
    return errorResponse(error);
  }
}
