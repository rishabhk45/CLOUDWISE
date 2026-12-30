import { describe, expect, it } from "vitest";
import { readBoundedJson } from "@/lib/security/body-limit";

describe("readBoundedJson", () => {
  it("rejects oversized request bodies with HTTP 413", async () => {
    const bigPayload = JSON.stringify({ data: "x".repeat(20_000) });
    const req = new Request("http://localhost:3000/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: bigPayload,
    });

    const result = await readBoundedJson(req, 16_384);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(413);
    }
  });

  it("rejects malformed or empty bodies with HTTP 400", async () => {
    const empty = new Request("http://localhost:3000/api/estimate", {
      method: "POST",
      body: "   ",
    });
    const res = await readBoundedJson(empty);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(400);
  });
});
