import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import Expense from "@backend/models/Expense";
import Project from "@backend/models/Project";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

const expenseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  amount: z.coerce.number().min(0.01, "Amount must be greater than zero"),
  category: z.string().min(1, "Category is required").default("Software"),
  date: z.string().optional(),
  project: z.string().optional().nullable(),
  receiptUrl: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const expenses = await Expense.find({ ownerId: userId })
      .populate("project", "title")
      .sort({ date: -1, createdAt: -1 })
      .lean();

    return successResponse(expenses);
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
    const parsed = expenseSchema.parse(body);

    if (parsed.project) {
      const proj = await Project.findOne({ _id: parsed.project, ownerId: userId });
      if (!proj) return errorResponse("Selected project does not exist", 400);
    }

    const expense = await Expense.create({
      ownerId: userId,
      title: parsed.title,
      amount: parsed.amount,
      category: parsed.category,
      date: parsed.date ? new Date(parsed.date) : new Date(),
      project: parsed.project || null,
      receiptUrl: parsed.receiptUrl,
      notes: parsed.notes,
    });

    const populated = await Expense.findById(expense._id).populate("project", "title");
    return successResponse(populated, "Expense recorded", 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}
