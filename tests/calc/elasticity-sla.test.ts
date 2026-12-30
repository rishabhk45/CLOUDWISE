import { describe, expect, it } from "vitest";
import { simulateElasticity } from "@/lib/calc/elasticity";

describe("simulateElasticity SLA breach detection", () => {
  it("records consecutive breach hours during a ramping surge", () => {
    // PaaS: 150 req/s -> 105 effective req/s per instance
    // h=0: 50 (need 1, running 1)
    // h=1: 200 (need 2, running 1) -> BREACH (unserved 95)
    // h=2: 350 (need 4, running 2) -> BREACH (unserved 140)
    // h=3: 350 (need 4, running 4) -> OK
    const rps = Array(24).fill(50);
    rps[1] = 200;
    rps[2] = 350;
    rps[3] = 350;

    const sim = simulateElasticity(rps, { capacityRps: 150, hourlyRateRs: 6 });
    expect(sim.slaBreachHours).toEqual([1, 2]);
    expect(sim.rows[1].unservedRps).toBe(95);
    expect(sim.rows[2].unservedRps).toBe(140);
    expect(sim.rows[3].slaBreach).toBe(false);
  });

  it("reports zero SLA breach hours when hour 0 starts warm at needed peak", () => {
    const rps = Array(24).fill(210); // needs 3 on VM Small
    const sim = simulateElasticity(rps, {
      capacityRps: 100,
      hourlyRateRs: 4,
      initialInstances: 3,
    });
    expect(sim.slaBreachHours).toEqual([]);
  });
});
