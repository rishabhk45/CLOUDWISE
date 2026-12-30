import { APP_CONFIG } from "@/config/cloudwise";

export interface HealthResponse {
  roll_no: string;
  problem: number;
  commit: string;
}

export function buildHealthPayload(
  env: NodeJS.ProcessEnv = process.env,
): HealthResponse {
  const rollNo = env.ROLL_NO?.trim() || "UNSET";
  const commit = env.VERCEL_GIT_COMMIT_SHA?.trim() || "local";

  return {
    roll_no: rollNo,
    problem: APP_CONFIG.problemNumber,
    commit,
  };
}

export async function GET(): Promise<Response> {
  const payload = buildHealthPayload();
  return Response.json(payload, {
    status: 200,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
