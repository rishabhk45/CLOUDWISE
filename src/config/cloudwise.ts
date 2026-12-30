/**
 * Single source of truth for CloudWise system parameters and the ABES Cloud rate card.
 * Problem 2 — Cloud Hackathon (all prices in fictional INR / Rs).
 *
 * Every calculation module MUST import constants from this file rather than
 * hard-coding numeric literals.
 */

export const APP_CONFIG = {
  name: "CloudWise",
  tagline: "Cloud Cost, Elasticity & Deployment Advisor",
  problemNumber: 2,
  currency: "INR",
  currencyLabel: "Rs",
  currencySymbol: "₹",
} as const;

export const SYSTEM_PARAMETERS = {
  /** Target CPU/capacity utilisation per instance (70%). */
  targetUtilisation: 0.7,
  /** Minimum active instances during every hour. */
  minInstances: 1,
  /** Hours before a newly requested instance can serve traffic. */
  scaleUpDelayHours: 1,
  /** Standard billing month length in days. */
  daysPerMonth: 30,
  /** Hours in a standard simulation profile. */
  hoursPerDay: 24,
  /** Standard billing month length in hours (30 * 24). */
  hoursPerMonth: 720,
} as const;

export type VmSizeId = "small" | "medium" | "large";

export interface VmTier {
  readonly id: VmSizeId;
  readonly name: string;
  readonly vcpu: number;
  readonly memoryGb: number;
  readonly hourlyRateRs: number;
  readonly capacityRps: number;
}

export const IAAS_VM_TIERS: Record<VmSizeId, VmTier> = {
  small: {
    id: "small",
    name: "IaaS VM Small",
    vcpu: 2,
    memoryGb: 4,
    hourlyRateRs: 4,
    capacityRps: 100,
  },
  medium: {
    id: "medium",
    name: "IaaS VM Medium",
    vcpu: 4,
    memoryGb: 8,
    hourlyRateRs: 8,
    capacityRps: 200,
  },
  large: {
    id: "large",
    name: "IaaS VM Large",
    vcpu: 8,
    memoryGb: 16,
    hourlyRateRs: 16,
    capacityRps: 400,
  },
} as const;

export const VM_TIER_ORDER: readonly VmSizeId[] = [
  "small",
  "medium",
  "large",
] as const;

export const RATE_CARD = {
  iaas: IAAS_VM_TIERS,
  reservedIaas: {
    /** 40% discount relative to on-demand hourly rate (any VM size). */
    discountRate: 0.4,
    /** Effective price multiplier after discount (1 - 0.40 = 0.60). */
    priceMultiplier: 0.6,
    /** Charged for all 720 hours of a 30-day month. */
    billedHoursPerMonth: SYSTEM_PARAMETERS.hoursPerMonth,
  },
  paas: {
    name: "PaaS App Instance",
    hourlyRateRs: 6,
    capacityRps: 150,
    scaleStep: 1,
  },
  saas: {
    name: "SaaS Per-User Plan",
    monthlyRatePerUserRs: 150,
    unlimitedCapacity: true,
  },
  onPremise: {
    name: "On-Premise Server",
    equivalentVmId: "large" as VmSizeId,
    capacityRps: 400,
    upfrontCostRs: 240_000,
    amortizationMonths: 36,
    monthlyOperatingCostRs: 3_000,
  },
  storage: {
    ratePerGbMonthRs: 2,
  },
  dataTransferOut: {
    ratePerGbRs: 5,
  },
} as const;

export const INPUT_LIMITS = {
  minUsers: 1,
  maxUsers: 1_000_000,
  minRps: 0,
  maxRps: 100_000,
  trafficHoursCount: 24,
  minStorageGb: 0,
  maxStorageGb: 1_000_000,
  minDataOutGb: 0,
  maxDataOutGb: 1_000_000,
  maxScenarioNameLength: 80,
  maxRequestBodyBytes: 16_384,
} as const;
