import { describe, expect, it } from "vitest";
import {
  calculateFixedPeakComputeMonthRs,
  calculateMoneySavedByScalingRs,
  calculateOverProvisioningWastePct,
} from "@/lib/calc/metrics";

describe("elasticity metrics helpers", () => {
  it("computes over-provisioning waste percentage accurately", () => {
    // Hand-worked: peak = 4 -> 96 instance-hours/day; actual needed = 48 -> 50% waste
    expect(calculateOverProvisioningWastePct(48, 96)).toBe(50);
    // Steady traffic: needed = peak -> 0% waste
    expect(calculateOverProvisioningWastePct(24, 24)).toBe(0);
    expect(calculateOverProvisioningWastePct(0, 0)).toBe(0);
  });

  it("computes monthly fixed-peak compute cost and savings", () => {
    // 3 instances * Rs 4/hr * 720 hrs = Rs 8,640
    expect(calculateFixedPeakComputeMonthRs(3, 4)).toBe(8640);
    expect(calculateMoneySavedByScalingRs(8640, 3240)).toBe(5400);
  });
});
