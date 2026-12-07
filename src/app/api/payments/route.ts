import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Payment from "@backend/models/Payment";
import Project from "@backend/models/Project";
import Client from "@backend/models/Client";
import Invoice from "@backend/models/Invoice";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

const paymentSchema = z.object({
  client: z.string().min(1, "Client is required"),
  project: z.string().min(1, "Project is required"),
  invoiceId: z.string().optional().nullable(),
  amount: z.coerce.number().min(0.01, "Amount must be greater than zero"),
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
    .default("Bank Transfer"),
  notes: z.string().optional().default(""),
});

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get("client");
    const projectId = searchParams.get("project");

    const query: Record<string, any> = { ownerId: userId };
    if (clientId) {
      query.client = clientId;
    }
    if (projectId) {
      query.project = projectId;
    }

    const payments = await Payment.find(query)
      .populate("client", "fullName email companyName")
      .populate("project", "title budget status")
      .sort({ paymentDate: -1, createdAt: -1 })
      .lean();

    return successResponse(payments);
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
    const validatedData = paymentSchema.parse(body);

    const [clientExists, projectExists] = await Promise.all([
      Client.findOne({ _id: validatedData.client, ownerId: userId }),
      Project.findOne({ _id: validatedData.project, ownerId: userId }),
    ]);

    if (!clientExists) {
      return errorResponse("Selected client does not exist", 400);
    }
    if (!projectExists) {
      return errorResponse("Selected project does not exist", 400);
    }

    if (validatedData.invoiceId) {
      const invoice = await Invoice.findOne({ _id: validatedData.invoiceId, ownerId: userId });
      if (!invoice) {
        return errorResponse("Selected invoice does not exist", 400);
      }
      if (invoice.status === "Cancelled") {
        return errorResponse("Cannot record payment for a cancelled invoice", 400);
      }
      const existingPayments = await Payment.find({ invoiceId: invoice._id, ownerId: userId }).lean();
      const currentPaid = existingPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
      if (currentPaid + validatedData.amount > invoice.total + 0.001) {
        return errorResponse("Payment amount exceeds remaining invoice balance", 400);
      }
    }

    const newPayment = await Payment.create({
      ...validatedData,
      ownerId: userId,
      invoiceId: validatedData.invoiceId || null,
      paymentDate: validatedData.paymentDate
        ? new Date(validatedData.paymentDate)
        : new Date(),
    });

    if (validatedData.invoiceId) {
      const invoice = await Invoice.findOne({ _id: validatedData.invoiceId, ownerId: userId });
      if (invoice) {
        const linkedPayments = await Payment.find({ invoiceId: invoice._id, ownerId: userId }).lean();
        const paidAmount = Math.round(linkedPayments.reduce((sum, p) => sum + (p.amount || 0), 0) * 100) / 100;
        const balance = Math.max(0, Math.round((invoice.total - paidAmount) * 100) / 100);
        const status = balance <= 0 ? "Paid" : paidAmount > 0 ? "Partially Paid" : invoice.status;
        await Invoice.findByIdAndUpdate(invoice._id, { paidAmount, balance, status });
      }
    }

    const populated = await Payment.findById(newPayment._id)
      .populate("client", "fullName email companyName")
      .populate("project", "title budget status");

    return successResponse(populated, "Payment recorded successfully", 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}
