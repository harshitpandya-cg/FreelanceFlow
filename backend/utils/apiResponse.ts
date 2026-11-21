import { NextResponse } from "next/server";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export function successResponse<T>(data: T, message?: string, status: number = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
      message,
    },
    { status }
  );
}

export function errorResponse(error: unknown, status: number = 400) {
  let errorMessage = "An unexpected error occurred";

  if (typeof error === "string") {
    errorMessage = error;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  } else if (error && typeof error === "object" && "message" in error) {
    errorMessage = String((error as any).message);
  }

  if (
    errorMessage.includes("MongoServerSelectionError") ||
    errorMessage.includes("ECONNREFUSED") ||
    errorMessage.includes("connection timed out")
  ) {
    errorMessage =
      "Unable to connect to MongoDB. Please ensure MongoDB is running and MONGODB_URI is correctly configured in your .env.local file.";
    status = 503;
  }

  return NextResponse.json(
    {
      success: false,
      error: errorMessage,
    },
    { status }
  );
}
