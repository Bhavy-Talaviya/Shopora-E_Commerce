import { NextResponse } from "next/server";
import { AppError } from "@/lib/auth-helpers";

export function handleApiError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.statusCode }
    );
  }

  console.error("API route error:", error);
  return NextResponse.json(
    { error: "Internal server error" },
    { status: 500 }
  );
}
