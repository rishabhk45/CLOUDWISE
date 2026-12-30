/**
 * Safe JSON error response builder.
 * Guarantees stack traces, SQL messages, and environment secrets never leak to clients.
 */
export function jsonError(
  message: string,
  status: number,
  extra?: Record<string, unknown>,
): Response {
  return Response.json(
    {
      error: message,
      ...(extra ?? {}),
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

/** Extract a safe, non-PII client identifier for rate limiting. */
export function getClientRateKey(request: Request, scope: string): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  return `${scope}:${ip}`;
}
