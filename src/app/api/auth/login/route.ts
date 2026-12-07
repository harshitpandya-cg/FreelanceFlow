import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import User from "@backend/models/User";
import { errorResponse } from "@backend/utils/apiResponse";
import { signSessionToken, getSessionCookieOptions } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";

const loginSchema = z.object({
  email: z.string().trim().email("Invalid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export async function POST(request: NextRequest) {
  try {
    if (!checkRateLimit(request, "auth-login", 15, 60_000)) {
      return errorResponse("Too many login attempts. Please try again later.", 429);
    }

    await connectToDatabase();
    const body = await request.json();
    const parsed = loginSchema.parse(body);

    const user = await User.findOne({ email: parsed.email });
    if (!user) {
      return errorResponse("Invalid email or password", 401);
    }

    const isValid = await bcrypt.compare(parsed.password, user.passwordHash);
    if (!isValid) {
      return errorResponse("Invalid email or password", 401);
    }

    const token = await signSessionToken({
      userId: user._id.toString(),
      email: user.email,
    });

    const response = NextResponse.json({
      success: true,
      data: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        title: user.title,
      },
      message: "Signed in successfully",
    });

    response.cookies.set(getSessionCookieOptions().name, token, getSessionCookieOptions());
    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}
