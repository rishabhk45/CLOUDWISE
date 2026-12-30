import { describe, expect, it } from "vitest";
import { calculateIaasOnDemandCost } from "@/lib/calc/iaas";
import type { WorkloadInput } from "@/types/cloudwise";

const steadyWorkload: WorkloadInput = {
  users: 100,
  hourlyRps: Array(24).fill(70),
  storageGb: 100,
  dataOutGb: 50,
  osControlNeeded: true,
  dataOnCampus: false,
};

describe("calculateIaasOnDemandCost", () => {
  it("matches hand-worked steady traffic cost across all VM tiers", () => {
    // Steady 70 req/s -> 1 instance for Small, Medium, and Large every hour (720 hrs)
    // Storage: 100 * 2 = Rs 200; Transfer: 50 * 5 = Rs 250
    const small = calculateIaasOnDemandCost(steadyWorkload, "small");
    expect(small.breakdown.computeRs).toBe(2880); // 1 * 4 * 720
    expect(small.breakdown.storageRs).toBe(200);
    expect(small.breakdown.transferRs).toBe(250);
    expect(small.breakdown.totalRs).toBe(3330);

    const medium = calculateIaasOnDemandCost(steadyWorkload, "medium");
    expect(medium.breakdown.computeRs).toBe(5760); // 1 * 8 * 720
    expect(medium.breakdown.totalRs).toBe(6210);

    const large = calculateIaasOnDemandCost(steadyWorkload, "large");
    expect(large.breakdown.computeRs).toBe(11520); // 1 * 16 * 720
    expect(large.breakdown.totalRs).toBe(11970);
  });
});
