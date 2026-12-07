import crypto from "crypto";
import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import connectToDatabase from "@backend/config/db";
import User from "@backend/models/User";
import PasswordResetToken from "@backend/models/PasswordResetToken";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { checkRateLimit } from "@/lib/rateLimit";

const resetSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

export async function POST(request: NextRequest) {
  try {
    if (!checkRateLimit(request, "auth-reset", 10, 60_000)) {
      return errorResponse("Too many requests. Please try again later.", 429);
    }

    await connectToDatabase();
    const body = await request.json();
    const parsed = resetSchema.parse(body);

    const tokenHash = crypto.createHash("sha256").update(parsed.token).digest("hex");
    const record = await PasswordResetToken.findOne({
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      return errorResponse("Invalid or expired password reset token.", 400);
    }

    const passwordHash = await bcrypt.hash(parsed.password, 12);
    await User.findByIdAndUpdate(record.userId, { passwordHash });

    record.usedAt = new Date();
    await record.save();

    return successResponse(null, "Password has been reset successfully. You can now sign in.");
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}
