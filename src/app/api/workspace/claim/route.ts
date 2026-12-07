import { NextRequest } from "next/server";
import connectToDatabase from "@backend/config/db";
import Client from "@backend/models/Client";
import Project from "@backend/models/Project";
import Task from "@backend/models/Task";
import Deliverable from "@backend/models/Deliverable";
import Payment from "@backend/models/Payment";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

const unclaimedFilter = {
  $or: [{ ownerId: null }, { ownerId: { $exists: false } }],
};

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) {
      return errorResponse("Unauthorized", 401);
    }

    await connectToDatabase();
    const [clients, projects, tasks, deliverables, payments] = await Promise.all([
      Client.countDocuments(unclaimedFilter),
      Project.countDocuments(unclaimedFilter),
      Task.countDocuments(unclaimedFilter),
      Deliverable.countDocuments(unclaimedFilter),
      Payment.countDocuments(unclaimedFilter),
    ]);

    const count = clients + projects + tasks + deliverables + payments;
    return successResponse({ hasUnclaimed: count > 0, count });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) {
      return errorResponse("Unauthorized", 401);
    }

    await connectToDatabase();
    const [c, p, t, d, pay] = await Promise.all([
      Client.updateMany(unclaimedFilter, { $set: { ownerId: userId } }),
      Project.updateMany(unclaimedFilter, { $set: { ownerId: userId } }),
      Task.updateMany(unclaimedFilter, { $set: { ownerId: userId } }),
      Deliverable.updateMany(unclaimedFilter, { $set: { ownerId: userId } }),
      Payment.updateMany(unclaimedFilter, { $set: { ownerId: userId } }),
    ]);

    const claimedCount =
      c.modifiedCount + p.modifiedCount + t.modifiedCount + d.modifiedCount + pay.modifiedCount;

    return successResponse(
      { claimedCount },
      claimedCount > 0
        ? `Claimed ${claimedCount} legacy workspace records.`
        : "No unclaimed records found."
    );
  } catch (error) {
    return errorResponse(error);
  }
}
