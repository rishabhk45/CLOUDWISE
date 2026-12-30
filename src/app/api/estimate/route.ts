import { checkRateLimit, RATE_LIMIT_POLICIES } from "@/db/rate-limits";
import { estimateWorkload } from "@/lib/calc";
import { readBoundedJson } from "@/lib/security/body-limit";
import { getClientRateKey, jsonError } from "@/lib/security/errors";
import { verifyRequestOrigin } from "@/lib/security/origin";
import { parseWorkloadWithZod } from "@/lib/validation/zod-schemas";

export async function POST(request: Request): Promise<Response> {
  const originCheck = verifyRequestOrigin(request);
  if (!originCheck.ok) {
    return jsonError(originCheck.error, 403);
  }

  const rate = await checkRateLimit(
    getClientRateKey(request, "estimate"),
    RATE_LIMIT_POLICIES.estimate.limit,
    RATE_LIMIT_POLICIES.estimate.windowSeconds,
  );
  if (!rate.allowed) {
    return jsonError(
      "Rate limit exceeded. Please wait before submitting more requests.",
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

  const estimate = estimateWorkload(parsed.data);
  return Response.json(estimate, {
    status: 200,
    headers: {
      "X-RateLimit-Remaining": String(rate.remaining),
    },
  });
}
