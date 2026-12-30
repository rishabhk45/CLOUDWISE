import { describe, expect, it } from "vitest";
import { calculateReservedIaasCost } from "@/lib/calc/reserved";
import type { WorkloadInput } from "@/types/cloudwise";

describe("calculateReservedIaasCost", () => {
  it("applies 40% discount across all 720 hours (hand-worked example)", () => {
    // Peak 210 req/s -> Medium VM (200 cap, 140 eff) needs ceil(210/140) = 2 instances
    // Hourly rate = 8 * 0.60 = Rs 4.80/hr
    // Compute = 2 * 4.80 * 720 = Rs 6,912
    // Storage = 200 * 2 = Rs 400; Transfer = 100 * 5 = Rs 500
    // Total = Rs 7,812
    const workload: WorkloadInput = {
      users: 200,
      hourlyRps: Array(24).fill(210),
      storageGb: 200,
      dataOutGb: 100,
      osControlNeeded: true,
      dataOnCampus: false,
    };

    const result = calculateReservedIaasCost(workload, "medium");
    expect(result.reservedInstances).toBe(2);
    expect(result.discountedHourlyRateRs).toBeCloseTo(4.8);
    expect(result.breakdown.computeRs).toBe(6912);
    expect(result.breakdown.storageRs).toBe(400);
    expect(result.breakdown.transferRs).toBe(500);
    expect(result.breakdown.totalRs).toBe(7812);
  });
});
