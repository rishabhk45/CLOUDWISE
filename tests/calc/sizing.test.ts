import { describe, expect, it } from "vitest";
import {
  calculateInstancesNeeded,
  calculatePeakInstances,
  getEffectiveCapacityRps,
} from "@/lib/calc/sizing";

describe("sizing helpers", () => {
  it("computes effective capacity at 70% target utilisation", () => {
    // Hand-worked: 100 * 0.70 = 70, 200 * 0.70 = 140, 150 * 0.70 = 105, 400 * 0.70 = 280
    expect(getEffectiveCapacityRps(100)).toBe(70);
    expect(getEffectiveCapacityRps(200)).toBe(140);
    expect(getEffectiveCapacityRps(150)).toBe(105);
    expect(getEffectiveCapacityRps(400)).toBe(280);
  });

  it("rejects non-positive capacity", () => {
    expect(() => getEffectiveCapacityRps(0)).toThrow();
    expect(() => getEffectiveCapacityRps(-50)).toThrow();
  });

  it("never drops below minimum 1 instance even at 0 req/s", () => {
    expect(calculateInstancesNeeded(0, 100)).toBe(1);
    expect(calculateInstancesNeeded(10, 400)).toBe(1);
  });

  it("matches hand-worked ceil(rps / (capacity * 0.70)) examples", () => {
    // VM Small (100 req/s -> 70 effective)
    expect(calculateInstancesNeeded(70, 100)).toBe(1);
    expect(calculateInstancesNeeded(71, 100)).toBe(2);
    expect(calculateInstancesNeeded(210, 100)).toBe(3);
    expect(calculateInstancesNeeded(211, 100)).toBe(4);

    // PaaS (150 req/s -> 105 effective)
    expect(calculateInstancesNeeded(105, 150)).toBe(1);
    expect(calculateInstancesNeeded(210, 150)).toBe(2);
    expect(calculateInstancesNeeded(250, 150)).toBe(3);

    // VM Large / On-premise (400 req/s -> 280 effective)
    expect(calculateInstancesNeeded(280, 400)).toBe(1);
    expect(calculateInstancesNeeded(281, 400)).toBe(2);
    expect(calculateInstancesNeeded(840, 400)).toBe(3);
  });

  it("computes peak instances over a 24-hour array", () => {
    const profile = [20, 50, 140, 211, 80, 30];
    // For VM Small (70 eff): max is ceil(211/70) = 4
    expect(calculatePeakInstances(profile, 100)).toBe(4);
  });
});
