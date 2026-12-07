import crypto from "crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import connectToDatabase from "@backend/config/db";
import User from "@backend/models/User";
import PasswordResetToken from "@backend/models/PasswordResetToken";
import { successResponse, errorResponse } from "@backend/utils/apiResponse";
import { checkRateLimit } from "@/lib/rateLimit";

const forgotSchema = z.object({
  email: z.string().trim().email("Invalid email address").toLowerCase(),
});

export async function POST(request: NextRequest) {
  try {
    if (!checkRateLimit(request, "auth-forgot", 5, 60_000)) {
      return errorResponse("Too many requests. Please try again later.", 429);
    }

    await connectToDatabase();
    const body = await request.json();
    const parsed = forgotSchema.parse(body);

    const user = await User.findOne({ email: parsed.email }).lean();
    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

      await PasswordResetToken.create({
        userId: user._id,
        tokenHash,
        expiresAt,
      });

      const baseUrl =
        process.env.NEXT_PUBLIC_APP_URL ||
        request.headers.get("origin") ||
        "http://localhost:3000";
      const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

      if (process.env.RESEND_API_KEY) {
        try {
          const resend = new Resend(process.env.RESEND_API_KEY);
          await resend.emails.send({
            from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
            to: user.email,
            subject: "Reset your FreelanceFlow password",
            html: `<p>Click the link below to reset your FreelanceFlow password. This link expires in 1 hour.</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
          });
        } catch {
          console.error("[Password Reset] Failed to send email via Resend.");
        }
      } else {
        console.info(`[Password Reset] Reset link for ${user.email}: ${resetUrl}`);
      }
    }

    return successResponse(
      null,
      "If an account with that email exists, a password reset link has been sent."
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(error.errors.map((e) => e.message).join(", "), 400);
    }
    return errorResponse(error);
  }
}
