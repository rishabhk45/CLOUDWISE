import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/estimate/route";
import { WORKLOAD_TEMPLATES } from "@/lib/calc/templates";

describe("POST /api/estimate", () => {
  it("returns full cost breakdown JSON for a valid workload", async () => {
    const req = new Request("http://localhost:3000/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(WORKLOAD_TEMPLATES[0].workload),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.breakdowns).toHaveLength(5);
    expect(json.recommendation).toHaveProperty("serviceModel");
    expect(["private", "hybrid"]).toContain(json.recommendation.deploymentModel);
  });

  it("rejects invalid JSON and non-24-hour traffic arrays with HTTP 400", async () => {
    const badJson = new Request("http://localhost:3000/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not-json",
    });
    expect((await POST(badJson)).status).toBe(400);

    const shortTraffic = new Request("http://localhost:3000/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...WORKLOAD_TEMPLATES[0].workload,
        hourlyRps: [10, 20],
      }),
    });
    const res = await POST(shortTraffic);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toContain("24");
  });
});
