import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Invoice from "@backend/models/Invoice";
import InvoiceCounter from "@backend/models/InvoiceCounter";
import Client from "@backend/models/Client";
import Project from "@backend/models/Project";
import ActivityLog from "@backend/models/ActivityLog";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

const invoiceSchema = z.object({
  client: z.string().min(1, "Client is required"),
  project: z.string().optional().nullable(),
  issueDate: z.string().optional(),
  dueDate: z.string().min(1, "Due date is required"),
  lineItems: z
    .array(
      z.object({
        description: z.string().min(1, "Item description is required"),
        quantity: z.coerce.number().min(0.01, "Quantity must be > 0"),
        unitPrice: z.coerce.number().min(0, "Unit price must be >= 0"),
      })
    )
    .min(1, "At least one line item is required"),
  taxRate: z.coerce.number().min(0).max(100).default(0),
  discountAmount: z.coerce.number().min(0).default(0),
  status: z.enum(["Draft", "Sent", "Cancelled"]).default("Draft"),
  notes: z.string().optional().default(""),
});

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const query: Record<string, any> = { ownerId: userId };
    if (status) query.status = status;

    const invoices = await Invoice.find(query)
      .populate("client", "fullName email companyName")
      .populate("project", "title")
      .sort({ createdAt: -1 })
      .lean();

    const now = new Date();
    const enriched = invoices.map((inv) => {
      const isOverdue =
        (inv.status === "Sent" || inv.status === "Partially Paid") &&
        new Date(inv.dueDate) < now;
      return {
        ...inv,
        status: isOverdue ? "Overdue" : inv.status,
      };
    });

    return successResponse(enriched);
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
    const parsed = invoiceSchema.parse(body);

    const clientExists = await Client.findOne({ _id: parsed.client, ownerId: userId });
    if (!clientExists) {
      return errorResponse("Selected client does not exist", 400);
    }

    if (parsed.project) {
      const projectExists = await Project.findOne({ _id: parsed.project, ownerId: userId });
      if (!projectExists) {
        return errorResponse("Selected project does not exist", 400);
      }
    }

    const subtotal = parsed.lineItems.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
    const taxAmount = Math.round(subtotal * (parsed.taxRate / 100) * 100) / 100;
    const total = Math.max(0, Math.round((subtotal + taxAmount - parsed.discountAmount) * 100) / 100);

    const counter = await InvoiceCounter.findOneAndUpdate(
      { ownerId: userId },
      { $inc: { seq: 1 } },
      { upsert: true, new: true }
    );
    const invoiceNumber = `INV-${String(counter.seq).padStart(4, "0")}`;

    const invoice = await Invoice.create({
      ownerId: userId,
      invoiceNumber,
      client: parsed.client,
      project: parsed.project || null,
      issueDate: parsed.issueDate ? new Date(parsed.issueDate) : new Date(),
      dueDate: new Date(parsed.dueDate),
      lineItems: parsed.lineItems,
      taxRate: parsed.taxRate,
      discountAmount: parsed.discountAmount,
      subtotal,
      taxAmount,
      total,
      paidAmount: 0,
      balance: total,
      status: parsed.status,
      notes: parsed.notes,
    });

    await ActivityLog.create({
      ownerId: userId,
      action: "created",
      entityType: "Invoice",
      entityId: invoice._id.toString(),
      summary: `Created invoice ${invoiceNumber} for ${clientExists.fullName}`,
    });

    const populated = await Invoice.findById(invoice._id)
      .populate("client", "fullName email companyName address")
      .populate("project", "title");

    return successResponse(populated, "Invoice created successfully", 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}
