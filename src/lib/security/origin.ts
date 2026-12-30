/**
 * Verify Origin / Host header on browser state-changing requests to prevent CSRF.
 * Non-browser API callers without an Origin header are allowed when explicitly permitted
 * (e.g., public POST /api/estimate evaluated via curl/Postman).
 */
export function verifyRequestOrigin(
  request: Request,
  options: { requireOrigin?: boolean } = {},
): { ok: true } | { ok: false; error: string } {
  const originHeader = request.headers.get("origin");
  if (!originHeader) {
    if (options.requireOrigin) {
      return { ok: false, error: "Missing Origin header." };
    }
    return { ok: true };
  }

  let originHost: string;
  try {
    originHost = new URL(originHeader).origin;
  } catch {
    return { ok: false, error: "Malformed Origin header." };
  }

  const allowedOrigins = new Set<string>();
  const requestOrigin = (() => {
    try {
      return new URL(request.url).origin;
    } catch {
      return null;
    }
  })();

  if (requestOrigin) {
    allowedOrigins.add(requestOrigin);
  }

  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    allowedOrigins.add(`${forwardedProto}://${forwardedHost}`);
  }

  const host = request.headers.get("host");
  if (host) {
    allowedOrigins.add(`https://${host}`);
    allowedOrigins.add(`http://${host}`);
  }

  const configuredOrigin = process.env.APP_ORIGIN?.trim();
  if (configuredOrigin) {
    try {
      allowedOrigins.add(new URL(configuredOrigin).origin);
    } catch {
      // Ignore invalid env value silently without leaking config.
    }
  }

  if (!allowedOrigins.has(originHost)) {
    return { ok: false, error: "Cross-origin state-changing request blocked." };
  }

  return { ok: true };
}
