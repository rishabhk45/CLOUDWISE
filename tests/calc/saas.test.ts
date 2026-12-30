import { describe, expect, it } from "vitest";
import { calculateSaasCost } from "@/lib/calc/saas";

describe("calculateSaasCost", () => {
  it("computes Rs 150/user/month plus storage and transfer separately", () => {
    // Hand-worked: 100 users * 150 = Rs 15,000
    // Storage: 50 * 2 = Rs 100; Transfer: 80 * 5 = Rs 400
    // Total: Rs 15,500
    const result = calculateSaasCost({
      users: 100,
      hourlyRps: Array(24).fill(500),
      storageGb: 50,
      dataOutGb: 80,
      osControlNeeded: false,
      dataOnCampus: false,
    });
    expect(result.computeRs).toBe(15000);
    expect(result.storageRs).toBe(100);
    expect(result.transferRs).toBe(400);
    expect(result.totalRs).toBe(15500);
  });
});
