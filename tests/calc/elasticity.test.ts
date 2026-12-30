import { describe, expect, it } from "vitest";
import { simulateElasticity } from "@/lib/calc/elasticity";

describe("simulateElasticity (hand-worked burst scenario)", () => {
  it("applies 1-hour scale-up delay and instant scale-down", () => {
    // VM Small: capacity = 100 req/s, effective = 70 req/s, hourlyRate = Rs 4
    // Hours 0..23: steady 70 except spike to 210 (needs 3) at h=2,3, then 140 (needs 2) at h=4, back to 70 at h=5..23
    const hourlyRps = Array(24).fill(70);
    hourlyRps[2] = 210; // needs 3, ready 1 -> running 1 (SLA breach!)
    hourlyRps[3] = 210; // needs 3, ready 3 -> running 3 (OK)
    hourlyRps[4] = 140; // needs 2, ready 3 -> running 2 (instant scale-down)
    // h=5: needs 1, ready 2 -> running 1

    const result = simulateElasticity(hourlyRps, {
      capacityRps: 100,
      hourlyRateRs: 4,
    });

    expect(result.rows[0].runningInstances).toBe(1);
    expect(result.rows[1].runningInstances).toBe(1);
    expect(result.rows[2]).toMatchObject({
      neededInstances: 3,
      runningInstances: 1,
      slaBreach: true,
      unservedRps: 140, // 210 - 1*70
    });
    expect(result.rows[3]).toMatchObject({
      neededInstances: 3,
      runningInstances: 3,
      slaBreach: false,
      unservedRps: 0,
    });
    expect(result.rows[4]).toMatchObject({
      neededInstances: 2,
      runningInstances: 2,
      slaBreach: false,
    });
    expect(result.rows[5]).toMatchObject({
      neededInstances: 1,
      runningInstances: 1,
      slaBreach: false,
    });

    // Hand-worked total running instance-hours/day:
    // 21 hours of 1 + 1 hour of 3 (h=3) + 1 hour of 2 (h=4) + 1 hour of 1 (h=2) = 27
    // Check: sum = 24 + (3-1) + (2-1) = 27
    expect(result.totalInstanceHoursPerDay).toBe(27);
    expect(result.peakInstances).toBe(3);
    expect(result.fixedPeakInstanceHoursPerDay).toBe(72); // 3 * 24

    // Hand-worked monthly compute:
    // Scaling: 27 * 4 * 30 = Rs 3,240
    // Fixed peak: 3 * 4 * 720 = Rs 8,640
    // Saved: 8,640 - 3,240 = Rs 5,400
    expect(result.scalingComputeCostMonthRs).toBe(3240);
    expect(result.fixedPeakComputeCostMonthRs).toBe(8640);
    expect(result.moneySavedByScalingRs).toBe(5400);
    expect(result.slaBreachHours).toEqual([2]);
  });

  it("throws when hourlyRps does not have exactly 24 entries", () => {
    expect(() =>
      simulateElasticity([10, 20, 30], { capacityRps: 100, hourlyRateRs: 4 }),
    ).toThrow(/24/);
  });
});
