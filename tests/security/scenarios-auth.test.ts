import { describe, expect, it } from "vitest";
import { POST as estimatePost } from "@/app/api/estimate/route";
import { POST as saveScenarioPost } from "@/app/api/scenarios/route";
import { WORKLOAD_TEMPLATES } from "@/lib/calc/templates";

describe("auth boundary enforcement", () => {
  it("keeps POST /api/estimate public without any login cookie", async () => {
    const req = new Request("http://localhost:3000/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(WORKLOAD_TEMPLATES[0].workload),
    });
    expect((await estimatePost(req)).status).toBe(200);
  });

  it("blocks unauthenticated POST /api/scenarios with HTTP 401", async () => {
    const req = new Request("http://localhost:3000/api/scenarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(WORKLOAD_TEMPLATES[0].workload),
    });
    const res = await saveScenarioPost(req);
    expect(res.status).toBe(401);
  });
});
