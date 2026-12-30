import { describe, expect, it } from "vitest";
import { calculateOnPremiseCost } from "@/lib/calc/on-premise";

describe("calculateOnPremiseCost", () => {
  it("amortizes Rs 240,000 over 36 months plus Rs 3,000/mo per server", () => {
    // Steady 200 req/s -> 1 server (400 * 0.70 = 280 eff)
    // CapEx/mo = 240,000 / 36 = Rs 6,666.67
    // OpEx/mo = Rs 3,000
    // Compute = Rs 9,666.67
    // Storage = 500 * 2 = Rs 1,000; Transfer = 100 * 5 = Rs 500
    // Total = Rs 11,166.67
    const result = calculateOnPremiseCost({
      users: 200,
      hourlyRps: Array(24).fill(200),
      storageGb: 500,
      dataOutGb: 100,
      osControlNeeded: false,
      dataOnCampus: true,
    });

    expect(result.serverCount).toBe(1);
    expect(result.monthlyAmortizedCapexRs).toBe(6666.67);
    expect(result.monthlyOpexRs).toBe(3000);
    expect(result.breakdown.computeRs).toBe(9666.67);
    expect(result.breakdown.storageRs).toBe(1000);
    expect(result.breakdown.transferRs).toBe(500);
    expect(result.breakdown.totalRs).toBe(11166.67);
  });

  it("scales server count linearly when peak exceeds 280 eff req/s", () => {
    const result = calculateOnPremiseCost({
      users: 600,
      hourlyRps: Array(24).fill(300), // needs 2 servers
      storageGb: 0,
      dataOutGb: 0,
      osControlNeeded: false,
      dataOnCampus: true,
    });
    expect(result.serverCount).toBe(2);
    expect(result.totalUpfrontCapexRs).toBe(480000);
    expect(result.monthlyOpexRs).toBe(6000);
  });
});
