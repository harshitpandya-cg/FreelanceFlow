import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import User from "@backend/models/User";
import { errorResponse } from "@backend/utils/apiResponse";
import { signSessionToken, getSessionCookieOptions } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Invalid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  title: z.string().trim().optional().default("Solo Freelancer"),
});

export async function POST(request: NextRequest) {
  try {
    if (!checkRateLimit(request, "auth-register", 10, 60_000)) {
      return errorResponse("Too many requests. Please try again later.", 429);
    }

    await connectToDatabase();
    const body = await request.json();
    const parsed = registerSchema.parse(body);

    const existing = await User.findOne({ email: parsed.email }).lean();
    if (existing) {
      return errorResponse("Unable to create account with the provided details.", 400);
    }

    const passwordHash = await bcrypt.hash(parsed.password, 12);
    const user = await User.create({
      name: parsed.name,
      email: parsed.email,
      passwordHash,
      title: parsed.title || "Solo Freelancer",
    });

    const token = await signSessionToken({
      userId: user._id.toString(),
      email: user.email,
    });

    const response = NextResponse.json(
      {
        success: true,
        data: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          title: user.title,
        },
        message: "Account created successfully",
      },
      { status: 201 }
    );

    response.cookies.set(getSessionCookieOptions().name, token, getSessionCookieOptions());
    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}
