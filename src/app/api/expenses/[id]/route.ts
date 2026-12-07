import { NextRequest } from "next/server";
import connectToDatabase from "@backend/config/db";
import Expense from "@backend/models/Expense";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const deleted = await Expense.findOneAndDelete({ _id: params.id, ownerId: userId });
    if (!deleted) return errorResponse("Expense not found", 404);

    return successResponse(null, "Expense deleted");
  } catch (error) {
    return errorResponse(error);
  }
}
