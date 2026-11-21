import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Payment from "@backend/models/Payment";
import Project from "@backend/models/Project";
import Client from "@backend/models/Client";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";

export const dynamic = "force-dynamic";

const paymentSchema = z.object({
  client: z.string().min(1, "Client is required"),
  project: z.string().min(1, "Project is required"),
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
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get("client");
    const projectId = searchParams.get("project");

    const query: Record<string, any> = {};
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
    await connectToDatabase();
    const body = await request.json();
    const validatedData = paymentSchema.parse(body);

    const [clientExists, projectExists] = await Promise.all([
      Client.findById(validatedData.client),
      Project.findById(validatedData.project),
    ]);

    if (!clientExists) {
      return errorResponse("Selected client does not exist", 400);
    }
    if (!projectExists) {
      return errorResponse("Selected project does not exist", 400);
    }

    const newPayment = await Payment.create({
      ...validatedData,
      paymentDate: validatedData.paymentDate
        ? new Date(validatedData.paymentDate)
        : new Date(),
    });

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
