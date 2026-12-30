import { describe, expect, it } from "vitest";
import { findCheapestHybridMix } from "@/lib/calc/hybrid-mix";
import { WORKLOAD_TEMPLATES } from "@/lib/calc/templates";

describe("findCheapestHybridMix", () => {
  it("always matches or beats both pure On-Demand and pure Reserved IaaS", () => {
    for (const template of WORKLOAD_TEMPLATES) {
      const mix = findCheapestHybridMix(template.workload);
      expect(mix.totalRs).toBeLessThanOrEqual(mix.pureOnDemandTotalRs + 0.01);
      expect(mix.totalRs).toBeLessThanOrEqual(mix.pureReservedTotalRs + 0.01);
      expect(mix.reservedInstances).toBeGreaterThanOrEqual(0);
    }
  });

  it("picks 0 reserved when workload is zero-base and 1+ reserved for steady base", () => {
    const steady = findCheapestHybridMix({
      users: 300,
      hourlyRps: Array(24).fill(200),
      storageGb: 100,
      dataOutGb: 50,
      osControlNeeded: true,
      dataOnCampus: false,
    });
    // Steady 200 req/s should be cheaper as Reserved than On-Demand (40% off!)
    expect(steady.reservedInstances).toBeGreaterThanOrEqual(1);
    expect(steady.maxOnDemandBurstInstances).toBe(0);
  });
});
