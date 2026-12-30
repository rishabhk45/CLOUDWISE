import { describe, expect, it } from "vitest";
import { calculatePaasCost } from "@/lib/calc/paas";
import type { WorkloadInput } from "@/types/cloudwise";

describe("calculatePaasCost", () => {
  it("matches hand-worked steady PaaS monthly cost", () => {
    // Steady 105 req/s -> PaaS effective cap = 150 * 0.70 = 105 -> exactly 1 instance
    // Compute: 1 * 6 * 720 = Rs 4,320
    // Storage: 100 * 2 = Rs 200; Transfer: 40 * 5 = Rs 200
    // Total: Rs 4,720
    const workload: WorkloadInput = {
      users: 100,
      hourlyRps: Array(24).fill(105),
      storageGb: 100,
      dataOutGb: 40,
      osControlNeeded: false,
      dataOnCampus: false,
    };

    const result = calculatePaasCost(workload);
    expect(result.simulation.peakInstances).toBe(1);
    expect(result.breakdown.computeRs).toBe(4320);
    expect(result.breakdown.storageRs).toBe(200);
    expect(result.breakdown.transferRs).toBe(200);
    expect(result.breakdown.totalRs).toBe(4720);
  });
});
