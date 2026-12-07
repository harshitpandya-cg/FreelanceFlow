import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Payment from "@backend/models/Payment";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

const updatePaymentSchema = z.object({
  amount: z.coerce.number().min(0.01).optional(),
  paymentDate: z.string().optional(),
  paymentMethod: z
    .enum([
      "Bank Transfer",
      "Credit Card",
      "PayPal",
      "Stripe",
      "Cash",
      "Crypto",
      "Other",
    ])
    .optional(),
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

    const payment = await Payment.findOne({ _id: id, ownerId: userId })
      .populate("client", "fullName email companyName")
      .populate("project", "title budget status");

    if (!payment) {
      return errorResponse("Payment not found", 404);
    }

    return successResponse(payment);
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
    const validatedData = updatePaymentSchema.parse(body);

    const updatePayload: Record<string, any> = { ...validatedData };
    if (validatedData.paymentDate !== undefined) {
      updatePayload.paymentDate = new Date(validatedData.paymentDate);
    }

    const updatedPayment = await Payment.findOneAndUpdate(
      { _id: id, ownerId: userId },
      updatePayload,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("client", "fullName email companyName")
      .populate("project", "title budget status");

    if (!updatedPayment) {
      return errorResponse("Payment not found", 404);
    }

    return successResponse(updatedPayment, "Payment updated successfully");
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

    const deleted = await Payment.findOneAndDelete({ _id: id, ownerId: userId });
    if (!deleted) {
      return errorResponse("Payment not found", 404);
    }

    return successResponse(null, "Payment record deleted successfully");
  } catch (error) {
    return errorResponse(error);
  }
}
