import { IAAS_VM_TIERS, type VmSizeId } from "@/config/cloudwise";
import {
  calculateStorageCostRs,
  calculateTransferCostRs,
} from "@/lib/calc/ancillary";
import { simulateElasticity } from "@/lib/calc/elasticity";
import { roundTo } from "@/lib/calc/format";
import type {
  CostBreakdown,
  ElasticitySummary,
  WorkloadInput,
} from "@/types/cloudwise";

export interface IaasOnDemandResult {
  vmSize: VmSizeId;
  breakdown: CostBreakdown;
  simulation: ElasticitySummary;
}

/** Calculate monthly on-demand IaaS cost using elastic 24-hour simulation. */
export function calculateIaasOnDemandCost(
  workload: WorkloadInput,
  vmSize: VmSizeId,
): IaasOnDemandResult {
  const vm = IAAS_VM_TIERS[vmSize];
  const simulation = simulateElasticity(workload.hourlyRps, {
    capacityRps: vm.capacityRps,
    hourlyRateRs: vm.hourlyRateRs,
  });

  const computeRs = simulation.scalingComputeCostMonthRs;
  const storageRs = calculateStorageCostRs(workload.storageGb);
  const transferRs = calculateTransferCostRs(workload.dataOutGb);
  const totalRs = roundTo(computeRs + storageRs + transferRs);

  return {
    vmSize,
    simulation,
    breakdown: {
      model: `iaas-on-demand-${vmSize}`,
      label: `On-Demand ${vm.name} (${vm.vcpu} vCPU, ${vm.memoryGb} GB)`,
      computeRs,
      storageRs,
      transferRs,
      totalRs,
      notes: `Peak ${simulation.peakInstances} VMs, ${simulation.slaBreachHours.length} SLA breach hr(s)`,
    },
  };
}
