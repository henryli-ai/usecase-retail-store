import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { ApiResponse } from "@/server/dto/api";

export function ok<T>(data: T) {
  return NextResponse.json<ApiResponse<T>>({ ok: true, data });
}

export function errorResponse(message: string, status = 500, details?: unknown) {
  return NextResponse.json<ApiResponse<never>>(
    {
      ok: false,
      error: { message, details }
    },
    { status }
  );
}

export async function handleRoute<T>(fn: () => Promise<T>) {
  try {
    return ok(await fn());
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse("Invalid request parameters", 400, error.flatten());
    }

    return errorResponse(
      error instanceof Error ? error.message : "Unexpected server error",
      500
    );
  }
}

export function parseSearchParams<T extends Record<string, unknown>>(
  request: Request,
  parser: { parse: (input: Record<string, string>) => T }
) {
  const url = new URL(request.url);
  const input = Object.fromEntries(url.searchParams.entries());
  return parser.parse(input);
}
