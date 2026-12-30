import { VM_TIER_ORDER, type VmSizeId } from "@/config/cloudwise";
import {
  calculateIaasOnDemandCost,
  type IaasOnDemandResult,
} from "@/lib/calc/iaas";
import {
  calculateReservedIaasCost,
  type ReservedIaasResult,
} from "@/lib/calc/reserved";
import type { WorkloadInput } from "@/types/cloudwise";

/** Return the cheapest VM size for on-demand IaaS across Small, Medium, and Large. */
export function selectCheapestOnDemandVm(
  workload: WorkloadInput,
): IaasOnDemandResult {
  const candidates = VM_TIER_ORDER.map((vmSize) =>
    calculateIaasOnDemandCost(workload, vmSize),
  );
  return candidates.reduce((best, current) =>
    current.breakdown.totalRs < best.breakdown.totalRs ? current : best,
  );
}

/** Return the cheapest VM size for reserved IaaS across Small, Medium, and Large. */
export function selectCheapestReservedVm(
  workload: WorkloadInput,
): ReservedIaasResult {
  const candidates = VM_TIER_ORDER.map((vmSize) =>
    calculateReservedIaasCost(workload, vmSize),
  );
  return candidates.reduce((best, current) =>
    current.breakdown.totalRs < best.breakdown.totalRs ? current : best,
  );
}

/** Return all three VM tier estimates for transparent side-by-side inspection. */
export function getAllIaasTierEstimates(workload: WorkloadInput): {
  onDemand: Record<VmSizeId, IaasOnDemandResult>;
  reserved: Record<VmSizeId, ReservedIaasResult>;
} {
  return {
    onDemand: {
      small: calculateIaasOnDemandCost(workload, "small"),
      medium: calculateIaasOnDemandCost(workload, "medium"),
      large: calculateIaasOnDemandCost(workload, "large"),
    },
    reserved: {
      small: calculateReservedIaasCost(workload, "small"),
      medium: calculateReservedIaasCost(workload, "medium"),
      large: calculateReservedIaasCost(workload, "large"),
    },
  };
}
