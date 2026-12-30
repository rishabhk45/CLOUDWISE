import { describe, expect, it } from "vitest";
import {
  calculateStorageCostRs,
  calculateTransferCostRs,
} from "@/lib/calc/ancillary";

describe("ancillary cost calculators", () => {
  it("calculates storage cost at Rs 2 per GB-month", () => {
    // Hand-worked: 500 GB * 2 = Rs 1000
    expect(calculateStorageCostRs(500)).toBe(1000);
    expect(calculateStorageCostRs(0)).toBe(0);
    expect(calculateStorageCostRs(12.5)).toBe(25);
  });

  it("calculates data transfer out cost at Rs 5 per GB", () => {
    // Hand-worked: 300 GB * 5 = Rs 1500
    expect(calculateTransferCostRs(300)).toBe(1500);
    expect(calculateTransferCostRs(0)).toBe(0);
    expect(calculateTransferCostRs(10.5)).toBe(52.5);
  });

  it("clamps negative inputs to zero", () => {
    expect(calculateStorageCostRs(-10)).toBe(0);
    expect(calculateTransferCostRs(-5)).toBe(0);
  });
});
