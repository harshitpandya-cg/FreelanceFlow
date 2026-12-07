import { NextRequest } from "next/server";
import connectToDatabase from "@backend/config/db";
import User from "@backend/models/User";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { getSessionUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) {
      return errorResponse("Unauthorized", 401);
    }

    await connectToDatabase();
    const user = await User.findById(userId).select("-passwordHash").lean();
    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    return successResponse({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      title: user.title,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
