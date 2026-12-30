import { DatabaseConfigError, isDatabaseConfigured } from "@/db/client";
import { checkRateLimit, RATE_LIMIT_POLICIES } from "@/db/rate-limits";
import { createScenario, listScenarioSummaries } from "@/db/scenarios";
import { getSessionFromRequest } from "@/lib/auth/session";
import { estimateWorkload } from "@/lib/calc";
import { readBoundedJson } from "@/lib/security/body-limit";
import { getClientRateKey, jsonError } from "@/lib/security/errors";
import { verifyRequestOrigin } from "@/lib/security/origin";
import { parseWorkloadWithZod } from "@/lib/validation/zod-schemas";

export async function GET(): Promise<Response> {
  if (!isDatabaseConfigured()) {
    return jsonError(
      "Scenario storage is unavailable because DATABASE_URL is not configured.",
      503,
      { scenarios: [] },
    );
  }

  try {
    const scenarios = await listScenarioSummaries(50);
    return Response.json({ scenarios }, { status: 200 });
  } catch {
    return jsonError("Failed to load saved scenarios. Please try again.", 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  const originCheck = verifyRequestOrigin(request);
  if (!originCheck.ok) {
    return jsonError(originCheck.error, 403);
  }

  const session = getSessionFromRequest(request);
  if (!session) {
    return jsonError(
      "Sign in as the evaluator account to save scenarios.",
      401,
    );
  }

  const rate = await checkRateLimit(
    getClientRateKey(request, "saveScenario"),
    RATE_LIMIT_POLICIES.saveScenario.limit,
    RATE_LIMIT_POLICIES.saveScenario.windowSeconds,
  );
  if (!rate.allowed) {
    return jsonError(
      "Too many scenario saves. Please wait a minute and retry.",
      429,
      { retryAfterSeconds: rate.resetInSeconds },
    );
  }

  const bodyResult = await readBoundedJson(request);
  if (!bodyResult.ok) {
    return jsonError(bodyResult.error, bodyResult.status);
  }

  const parsed = parseWorkloadWithZod(bodyResult.data);
  if (!parsed.ok) {
    return jsonError(parsed.error, 400, { fieldErrors: parsed.fieldErrors });
  }

  try {
    const estimate = estimateWorkload(parsed.data);
    const saved = await createScenario(parsed.data, estimate);
    return Response.json(
      {
        id: saved.id,
        url: `/scenario/${saved.id}`,
        scenario: saved,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof DatabaseConfigError) {
      return jsonError(
        "Saving scenarios requires DATABASE_URL (Neon Postgres).",
        503,
      );
    }
    return jsonError("Could not save scenario right now. Please try again.", 500);
  }
}
