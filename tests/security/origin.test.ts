import { describe, expect, it } from "vitest";
import { verifyRequestOrigin } from "@/lib/security/origin";

describe("verifyRequestOrigin", () => {
  it("allows same-origin browser requests", () => {
    const req = new Request("https://cloudwise.vercel.app/api/scenarios", {
      method: "POST",
      headers: {
        Origin: "https://cloudwise.vercel.app",
        Host: "cloudwise.vercel.app",
      },
    });
    expect(verifyRequestOrigin(req).ok).toBe(true);
  });

  it("blocks cross-origin browser requests", () => {
    const req = new Request("https://cloudwise.vercel.app/api/scenarios", {
      method: "POST",
      headers: {
        Origin: "https://evil.example",
        Host: "cloudwise.vercel.app",
      },
    });
    expect(verifyRequestOrigin(req).ok).toBe(false);
  });

  it("blocks malformed Origin headers", () => {
    const req = new Request("https://cloudwise.vercel.app/api/scenarios", {
      method: "POST",
      headers: { Origin: "not-a-url" },
    });
    expect(verifyRequestOrigin(req).ok).toBe(false);
  });
});
