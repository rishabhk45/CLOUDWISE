import { createHmac, timingSafeEqual } from "node:crypto";
import { verifyPassword } from "@/lib/auth/password";

export const SESSION_COOKIE_NAME = "cloudwise_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export interface SessionPayload {
  email: string;
  exp: number;
}

function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    return null;
  }
  return secret;
}

export function isAuthConfigured(): boolean {
  return Boolean(
    process.env.EVALUATOR_EMAIL?.trim() &&
      process.env.EVALUATOR_PASSWORD_HASH?.trim() &&
      getSessionSecret(),
  );
}

/** Check evaluator credentials strictly against env vars and hashed password. */
export function authenticateEvaluator(email: string, password: string): boolean {
  const expectedEmail = process.env.EVALUATOR_EMAIL?.trim().toLowerCase();
  const expectedHash = process.env.EVALUATOR_PASSWORD_HASH?.trim();
  if (!expectedEmail || !expectedHash) {
    return false;
  }
  if (email.trim().toLowerCase() !== expectedEmail) {
    return false;
  }
  return verifyPassword(password, expectedHash);
}

function signPayload(encoded: string, secret: string): string {
  return createHmac("sha256", secret).update(encoded).digest("base64url");
}

/** Create a signed, expiring session token string. */
export function createSessionToken(
  email: string,
  secretOverride?: string,
): string {
  const secret = secretOverride ?? getSessionSecret();
  if (!secret) {
    throw new Error("SESSION_SECRET is not configured.");
  }
  const payload: SessionPayload = {
    email,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = signPayload(encoded, secret);
  return `${encoded}.${sig}`;
}

/** Verify a signed session token using constant-time HMAC comparison. */
export function verifySessionToken(
  token: string | undefined,
  secretOverride?: string,
): SessionPayload | null {
  if (!token) {
    return null;
  }
  const secret = secretOverride ?? getSessionSecret();
  if (!secret) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }
  const [encoded, sig] = parts;
  if (!encoded || !sig) {
    return null;
  }

  const expectedSig = signPayload(encoded, secret);
  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) {
    return null;
  }
  if (!timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (!parsed.email || typeof parsed.exp !== "number") {
      return null;
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/** Extract cookie value safely from a Request header. */
export function readCookieFromRequest(
  request: Request,
  name: string,
): string | undefined {
  const header = request.headers.get("cookie");
  if (!header) {
    return undefined;
  }
  const pairs = header.split(";");
  for (const pair of pairs) {
    const [rawKey, ...rest] = pair.trim().split("=");
    if (rawKey === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return undefined;
}

export function getSessionFromRequest(request: Request): SessionPayload | null {
  const token = readCookieFromRequest(request, SESSION_COOKIE_NAME);
  return verifySessionToken(token);
}

/** Build HttpOnly, Secure (in prod), SameSite=Lax Set-Cookie value. */
export function buildSessionCookie(token: string): string {
  const isProd = process.env.NODE_ENV === "production";
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isProd) {
    attrs.push("Secure");
  }
  return attrs.join("; ");
}

export function buildClearSessionCookie(): string {
  const isProd = process.env.NODE_ENV === "production";
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (isProd) {
    attrs.push("Secure");
  }
  return attrs.join("; ");
}
