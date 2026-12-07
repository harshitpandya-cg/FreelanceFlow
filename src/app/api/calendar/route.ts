import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import CalendarEvent from "@backend/models/CalendarEvent";
import Project from "@backend/models/Project";
import Task from "@backend/models/Task";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

const eventSchema = z.object({
  title: z.string().min(1, "Event title is required"),
  description: z.string().optional().default(""),
  start: z.string().min(1, "Start date is required"),
  end: z.string().optional().nullable(),
  allDay: z.boolean().default(false),
  type: z.enum(["meeting", "milestone", "reminder", "other"]).default("meeting"),
});

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) return errorResponse("Unauthorized", 401);

    await connectToDatabase();
    const [events, projects, tasks] = await Promise.all([
      CalendarEvent.find({ ownerId: userId }).sort({ start: 1 }).lean(),
      Project.find({ ownerId: userId, deadline: { $ne: null } }).select("title deadline status").lean(),
      Task.find({ ownerId: userId, dueDate: { $ne: null } }).select("title dueDate status priority").lean(),
    ]);

    const combined = [
      ...events.map((e) => ({
        id: e._id.toString(),
        title: e.title,
        description: e.description,
        start: e.start,
        end: e.end,
        allDay: e.allDay,
        source: "event" as const,
        type: e.type,
      })),
      ...projects.map((p) => ({
        id: `proj-${p._id}`,
        title: `Project: ${p.title}`,
        description: `Status: ${p.status}`,
        start: p.deadline,
        end: null,
        allDay: true,
        source: "project" as const,
        type: "milestone",
        link: `/projects/${p._id}`,
      })),
      ...tasks.map((t) => ({
        id: `task-${t._id}`,
        title: `Task: ${t.title}`,
        description: `${t.priority} • ${t.status}`,
        start: t.dueDate,
        end: null,
        allDay: true,
        source: "task" as const,
        type: "reminder",
        link: "/tasks",
      })),
    ];

    return successResponse(combined);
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
    const parsed = eventSchema.parse(body);

    const event = await CalendarEvent.create({
      ownerId: userId,
      title: parsed.title,
      description: parsed.description,
      start: new Date(parsed.start),
      end: parsed.end ? new Date(parsed.end) : null,
      allDay: parsed.allDay,
      type: parsed.type,
    });

    return successResponse(event, "Event created", 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}
