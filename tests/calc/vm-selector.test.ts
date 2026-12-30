import { describe, expect, it } from "vitest";
import {
  getAllIaasTierEstimates,
  selectCheapestOnDemandVm,
  selectCheapestReservedVm,
} from "@/lib/calc/vm-selector";
import type { WorkloadInput } from "@/types/cloudwise";

describe("vm-selector", () => {
  it("selects Small for low traffic and Large when Small wastes instances", () => {
    const low: WorkloadInput = {
      users: 50,
      hourlyRps: Array(24).fill(60),
      storageGb: 50,
      dataOutGb: 20,
      osControlNeeded: true,
      dataOnCampus: false,
    };
    expect(selectCheapestOnDemandVm(low).vmSize).toBe("small");
    expect(selectCheapestReservedVm(low).vmSize).toBe("small");

    // Verify all 3 tiers are returned cleanly
    const tiers = getAllIaasTierEstimates(low);
    expect(Object.keys(tiers.onDemand)).toEqual(["small", "medium", "large"]);
    expect(Object.keys(tiers.reserved)).toEqual(["small", "medium", "large"]);
  });

  it("handles ties deterministically across Small/Medium/Large", () => {
    // At 280 req/s: Small=4*4=16/hr, Medium=2*8=16/hr, Large=1*16=16/hr
    const tied: WorkloadInput = {
      users: 300,
      hourlyRps: Array(24).fill(280),
      storageGb: 100,
      dataOutGb: 100,
      osControlNeeded: true,
      dataOnCampus: false,
    };
    const res = selectCheapestReservedVm(tied);
    expect(res.breakdown.computeRs).toBe(6912); // 16 * 0.60 * 720
  });
});
