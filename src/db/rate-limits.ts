import { getSql, isDatabaseConfigured } from "@/db/client";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInSeconds: number;
  backedByDb: boolean;
}

/**
 * Database-backed fixed-window rate limiter using strictly parameterised SQL.
 * Limits are intentionally generous for evaluators while blocking abuse.
 * If DATABASE_URL is not configured yet, fails open safely without crashing.
 */
export async function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  if (!isDatabaseConfigured()) {
    return {
      allowed: true,
      remaining: limit,
      resetInSeconds: windowSeconds,
      backedByDb: false,
    };
  }

  try {
    const sql = getSql();
    const rows = (await sql`
      INSERT INTO rate_limits (bucket_key, count, window_start)
      VALUES (${bucketKey}, 1, NOW())
      ON CONFLICT (bucket_key) DO UPDATE SET
        count = CASE
          WHEN rate_limits.window_start < NOW() - (${windowSeconds} * INTERVAL '1 second')
            THEN 1
          ELSE rate_limits.count + 1
        END,
        window_start = CASE
          WHEN rate_limits.window_start < NOW() - (${windowSeconds} * INTERVAL '1 second')
            THEN NOW()
          ELSE rate_limits.window_start
        END
      RETURNING count, EXTRACT(EPOCH FROM (NOW() - window_start))::int AS elapsed
    `) as Array<{ count: number; elapsed: number }>;

    const count = Number(rows[0]?.count ?? 1);
    const elapsed = Number(rows[0]?.elapsed ?? 0);
    const allowed = count <= limit;

    return {
      allowed,
      remaining: Math.max(0, limit - count),
      resetInSeconds: Math.max(1, windowSeconds - elapsed),
      backedByDb: true,
    };
  } catch {
    // Do not expose DB errors or block legitimate evaluators on transient DB hiccups.
    return {
      allowed: true,
      remaining: limit,
      resetInSeconds: windowSeconds,
      backedByDb: false,
    };
  }
}

export const RATE_LIMIT_POLICIES = {
  estimate: { limit: 120, windowSeconds: 60 },
  saveScenario: { limit: 60, windowSeconds: 60 },
  login: { limit: 30, windowSeconds: 60 },
} as const;
