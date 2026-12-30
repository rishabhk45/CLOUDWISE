import { describe, expect, it } from "vitest";
import { calculateOnPremiseBreakeven } from "@/lib/calc/breakeven";
import { estimateWorkload } from "@/lib/calc/estimate";
import type { WorkloadInput } from "@/types/cloudwise";

describe("calculateOnPremiseBreakeven", () => {
  it("finds the exact month where on-premise cumulative beats high-RPS cloud", () => {
    // Steady 280 req/s:
    // On-Prem: 1 server -> CapEx 240,000 upfront + OpEx 3,000/mo
    // On-Demand VM Large: 1 * 16 * 720 = 11,520/mo
    // Diff/mo = 11,520 - 3,000 = 8,520/mo
    // Break-even: 240,000 / 8,520 = 28.17 -> Month 29!
    const workload: WorkloadInput = {
      users: 400,
      hourlyRps: Array(24).fill(280),
      storageGb: 0,
      dataOutGb: 0,
      osControlNeeded: true,
      dataOnCampus: true,
      preferredVmSize: "large",
    };

    const estimate = estimateWorkload(workload);
    const result = calculateOnPremiseBreakeven(estimate, 48);

    expect(result.points).toHaveLength(48);
    expect(result.breakEvenMonthVsOnDemand).toBe(29);
    // Reserved IaaS Large = 6,912/mo -> diff 3,912/mo -> 240,000/3,912 = 61.3 -> > 48 months
    expect(result.breakEvenMonthVsReserved).toBeNull();
  });
});
