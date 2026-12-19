import { NextResponse } from "next/server";
import { isGeniffyError } from "@/lib/memory";

export function errorResponse(error: unknown, fallbackMessage: string): NextResponse {
  if (isGeniffyError(error)) {
    const status =
      typeof error.status === "number" && error.status >= 400 && error.status < 600
        ? error.status
        : 502;
    return NextResponse.json(
      {
        error: error.message || fallbackMessage,
        code: error.code ?? "geniffy_error",
        requestId: error.requestId ?? null,
      },
      { status }
    );
  }

  const message = error instanceof Error ? error.message : fallbackMessage;
  const isValidation =
    message.includes("must not be empty") ||
    message.includes("Invalid memoryId") ||
    message.includes("required");

  return NextResponse.json(
    {
      error: message,
      code: isValidation ? "validation_error" : "internal_error",
      requestId: null,
    },
    { status: isValidation ? 400 : 500 }
  );
}
