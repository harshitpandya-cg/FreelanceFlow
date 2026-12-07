import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Invoice from "@backend/models/Invoice";
import Payment from "@backend/models/Payment";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

const updateInvoiceSchema = z.object({
  status: z.enum(["Draft", "Sent", "Cancelled"]).optional(),
  dueDate: z.string().optional(),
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
    const invoice = await Invoice.findOne({ _id: params.id, ownerId: userId })
      .populate("client", "fullName email companyName address phone")
      .populate("project", "title")
      .lean();

    if (!invoice) return errorResponse("Invoice not found", 404);

    const payments = await Payment.find({ invoiceId: invoice._id, ownerId: userId })
      .sort({ paymentDate: -1 })
      .lean();

    const isOverdue =
      (invoice.status === "Sent" || invoice.status === "Partially Paid") &&
      new Date(invoice.dueDate) < new Date();

    return successResponse({
      ...invoice,
      status: isOverdue ? "Overdue" : invoice.status,
      payments,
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
    const body = await request.json();
    const parsed = updateInvoiceSchema.parse(body);

    const updatePayload: Record<string, any> = { ...parsed };
    if (parsed.dueDate) updatePayload.dueDate = new Date(parsed.dueDate);

    const updated = await Invoice.findOneAndUpdate(
      { _id: params.id, ownerId: userId },
      updatePayload,
      { new: true, runValidators: true }
    )
      .populate("client", "fullName email companyName")
      .populate("project", "title");

    if (!updated) return errorResponse("Invoice not found", 404);
    return successResponse(updated, "Invoice updated");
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
    const deleted = await Invoice.findOneAndDelete({ _id: params.id, ownerId: userId });
    if (!deleted) return errorResponse("Invoice not found", 404);

    return successResponse(null, "Invoice deleted");
  } catch (error) {
    return errorResponse(error);
  }
}
