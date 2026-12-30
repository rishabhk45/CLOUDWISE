import { checkRateLimit, RATE_LIMIT_POLICIES } from "@/db/rate-limits";
import {
  authenticateEvaluator,
  buildSessionCookie,
  createSessionToken,
  isAuthConfigured,
} from "@/lib/auth/session";
import { readBoundedJson } from "@/lib/security/body-limit";
import { getClientRateKey, jsonError } from "@/lib/security/errors";
import { verifyRequestOrigin } from "@/lib/security/origin";
import { loginSchema } from "@/lib/validation/zod-schemas";

export async function POST(request: Request): Promise<Response> {
  const originCheck = verifyRequestOrigin(request);
  if (!originCheck.ok) {
    return jsonError(originCheck.error, 403);
  }

  const rate = await checkRateLimit(
    getClientRateKey(request, "login"),
    RATE_LIMIT_POLICIES.login.limit,
    RATE_LIMIT_POLICIES.login.windowSeconds,
  );
  if (!rate.allowed) {
    return jsonError("Too many login attempts. Please wait a minute.", 429, {
      retryAfterSeconds: rate.resetInSeconds,
    });
  }

  if (!isAuthConfigured()) {
    return jsonError(
      "Evaluator login is not configured. Set EVALUATOR_EMAIL, EVALUATOR_PASSWORD_HASH, and SESSION_SECRET.",
      503,
    );
  }

  const bodyResult = await readBoundedJson(request, 2_048);
  if (!bodyResult.ok) {
    return jsonError(bodyResult.error, bodyResult.status);
  }

  const parsed = loginSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid login credentials format.",
      400,
    );
  }

  const valid = authenticateEvaluator(parsed.data.email, parsed.data.password);
  if (!valid) {
    return jsonError("Invalid email or password.", 401);
  }

  const token = createSessionToken(parsed.data.email);
  return Response.json(
    { ok: true, email: parsed.data.email },
    {
      status: 200,
      headers: {
        "Set-Cookie": buildSessionCookie(token),
        "Cache-Control": "no-store",
      },
    },
  );
}
