import { describe, expect, it } from "vitest";
import { buildHealthPayload, GET } from "@/app/health/route";

describe("GET /health", () => {
  it("returns roll_no, problem: 2, and commit from env", () => {
    const payload = buildHealthPayload({
      NODE_ENV: "test",
      ROLL_NO: "2300320100123",
      VERCEL_GIT_COMMIT_SHA: "abc123def456",
    });

    expect(payload).toEqual({
      roll_no: "2300320100123",
      problem: 2,
      commit: "abc123def456",
    });
  });

  it("falls back safely when env vars are missing", () => {
    const payload = buildHealthPayload({ NODE_ENV: "test" });

    expect(payload.roll_no).toBe("UNSET");
    expect(payload.problem).toBe(2);
    expect(payload.commit).toBe("local");
  });

  it("returns HTTP 200 JSON with no-store cache header", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    const json = await response.json();
    expect(json).toHaveProperty("roll_no");
    expect(json.problem).toBe(2);
    expect(json).toHaveProperty("commit");
  });
});
