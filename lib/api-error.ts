import { NextResponse } from "next/server";
import { isGeniffyError } from "@/lib/memory";

function sanitizeErrorMessage(rawMessage: string, fallbackMessage: string): string {
  const trimmed = rawMessage.trim();
  if (!trimmed) return fallbackMessage;

  // Unwrap JSON-encoded upstream SDK error messages without leaking raw stack traces
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as { error?: { message?: string }; message?: string };
      const inner = parsed?.error?.message || parsed?.message;
      if (typeof inner === "string" && inner.trim()) {
        return inner.split(/\r?\n/)[0].trim();
      }
    } catch {
      // Fall through to first-line sanitization
    }
  }

  const firstLine = trimmed.split(/\r?\n/)[0]?.trim() || fallbackMessage;
  if (/\bat\s+[\w.$]+\s*\(/.test(firstLine)) {
    return fallbackMessage;
  }
  return firstLine;
}

export function errorResponse(error: unknown, fallbackMessage: string): NextResponse {
  if (isGeniffyError(error)) {
    const status =
      typeof error.status === "number" && error.status >= 400 && error.status < 600
        ? error.status
        : 502;
    return NextResponse.json(
      {
        error: sanitizeErrorMessage(error.message || "", fallbackMessage),
        code: error.code ?? "geniffy_error",
        requestId: error.requestId ?? null,
      },
      { status }
    );
  }

  const rawMessage = error instanceof Error ? error.message : fallbackMessage;
  const message = sanitizeErrorMessage(rawMessage, fallbackMessage);

  if (
    /not configured|missing.*api[_\s]?key|GENIFFY_API_KEY|GEMINI_API_KEY/i.test(
      message
    )
  ) {
    return NextResponse.json(
      {
        error: message,
        code: "config_error",
        requestId: null,
      },
      { status: 503 }
    );
  }

  if (
    /timed out|timeout|ETIMEDOUT|AbortError/i.test(message) ||
    (error instanceof Error && error.name === "AbortError")
  ) {
    return NextResponse.json(
      {
        error: "Clinical AI request timed out. Please try again.",
        code: "upstream_timeout",
        requestId: null,
      },
      { status: 504 }
    );
  }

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
