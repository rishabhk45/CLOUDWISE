import type { VmSizeId } from "@/config/cloudwise";

export type ServiceModel = "IaaS" | "PaaS" | "SaaS";

export type DeploymentModel = "public" | "private" | "hybrid" | "community";

export interface WorkloadInput {
  name?: string;
  users: number;
  /** Exactly 24 hourly request-per-second values (hour 0 to hour 23). */
  hourlyRps: number[];
  storageGb: number;
  dataOutGb: number;
  osControlNeeded: boolean;
  dataOnCampus: boolean;
  preferredVmSize?: VmSizeId;
}

export interface CostBreakdown {
  model: string;
  label: string;
  computeRs: number;
  storageRs: number;
  transferRs: number;
  totalRs: number;
  notes?: string;
}

export interface HourlySimulationRow {
  hour: number;
  rps: number;
  neededInstances: number;
  runningInstances: number;
  effectiveCapacityRps: number;
  slaBreach: boolean;
  unservedRps: number;
  overProvisionedInstances: number;
  hourlyComputeRs: number;
}

export interface ElasticitySummary {
  rows: HourlySimulationRow[];
  peakInstances: number;
  totalInstanceHoursPerDay: number;
  fixedPeakInstanceHoursPerDay: number;
  overProvisioningWastePct: number;
  scalingComputeCostMonthRs: number;
  fixedPeakComputeCostMonthRs: number;
  moneySavedByScalingRs: number;
  slaBreachHours: number[];
}

export interface Recommendation {
  serviceModel: ServiceModel;
  deploymentModel: DeploymentModel;
  reasons: string[];
}
