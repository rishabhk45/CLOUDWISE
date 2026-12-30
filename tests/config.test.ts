import { describe, expect, it } from "vitest";
import {
  APP_CONFIG,
  IAAS_VM_TIERS,
  RATE_CARD,
  SYSTEM_PARAMETERS,
} from "@/config/cloudwise";

describe("CloudWise configuration", () => {
  it("matches Problem 2 system parameters", () => {
    expect(APP_CONFIG.problemNumber).toBe(2);
    expect(SYSTEM_PARAMETERS.targetUtilisation).toBe(0.7);
    expect(SYSTEM_PARAMETERS.minInstances).toBe(1);
    expect(SYSTEM_PARAMETERS.scaleUpDelayHours).toBe(1);
    expect(SYSTEM_PARAMETERS.daysPerMonth).toBe(30);
    expect(SYSTEM_PARAMETERS.hoursPerMonth).toBe(720);
  });

  it("matches ABES Cloud rate card values", () => {
    expect(IAAS_VM_TIERS.small).toMatchObject({
      vcpu: 2,
      memoryGb: 4,
      hourlyRateRs: 4,
      capacityRps: 100,
    });
    expect(IAAS_VM_TIERS.medium).toMatchObject({
      vcpu: 4,
      memoryGb: 8,
      hourlyRateRs: 8,
      capacityRps: 200,
    });
    expect(IAAS_VM_TIERS.large).toMatchObject({
      vcpu: 8,
      memoryGb: 16,
      hourlyRateRs: 16,
      capacityRps: 400,
    });
    expect(RATE_CARD.reservedIaas.discountRate).toBe(0.4);
    expect(RATE_CARD.reservedIaas.priceMultiplier).toBeCloseTo(0.6);
    expect(RATE_CARD.reservedIaas.billedHoursPerMonth).toBe(720);
    expect(RATE_CARD.paas).toMatchObject({
      hourlyRateRs: 6,
      capacityRps: 150,
      scaleStep: 1,
    });
    expect(RATE_CARD.saas).toMatchObject({
      monthlyRatePerUserRs: 150,
      unlimitedCapacity: true,
    });
    expect(RATE_CARD.onPremise).toMatchObject({
      capacityRps: 400,
      upfrontCostRs: 240_000,
      amortizationMonths: 36,
      monthlyOperatingCostRs: 3_000,
    });
    expect(RATE_CARD.storage.ratePerGbMonthRs).toBe(2);
    expect(RATE_CARD.dataTransferOut.ratePerGbRs).toBe(5);
  });
});
