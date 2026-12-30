import {
  IAAS_VM_TIERS,
  RATE_CARD,
  SYSTEM_PARAMETERS,
  VM_TIER_ORDER,
  type VmSizeId,
} from "@/config/cloudwise";
import {
  calculateStorageCostRs,
  calculateTransferCostRs,
} from "@/lib/calc/ancillary";
import { simulateElasticity } from "@/lib/calc/elasticity";
import { roundTo } from "@/lib/calc/format";
import type { WorkloadInput } from "@/types/cloudwise";

export interface HybridMixResult {
  vmSize: VmSizeId;
  vmLabel: string;
  reservedInstances: number;
  maxOnDemandBurstInstances: number;
  reservedComputeRs: number;
  onDemandBurstComputeRs: number;
  storageRs: number;
  transferRs: number;
  totalRs: number;
  pureOnDemandTotalRs: number;
  pureReservedTotalRs: number;
  savingsVsBestPureRs: number;
}

/**
 * Exhaustively search every (vmSize, reservedCount) combination from 0..peakInstances
 * to find the cheapest hybrid mix of Reserved + elastic On-Demand IaaS.
 */
export function findCheapestHybridMix(workload: WorkloadInput): HybridMixResult {
  const storageRs = calculateStorageCostRs(workload.storageGb);
  const transferRs = calculateTransferCostRs(workload.dataOutGb);

  let best: HybridMixResult | null = null;

  for (const vmSize of VM_TIER_ORDER) {
    const vm = IAAS_VM_TIERS[vmSize];
    const sim = simulateElasticity(workload.hourlyRps, {
      capacityRps: vm.capacityRps,
      hourlyRateRs: vm.hourlyRateRs,
    });

    const discountedHourly =
      vm.hourlyRateRs * RATE_CARD.reservedIaas.priceMultiplier;
    const pureOnDemandTotalRs = roundTo(
      sim.scalingComputeCostMonthRs + storageRs + transferRs,
    );
    const pureReservedTotalRs = roundTo(
      sim.peakInstances *
        discountedHourly *
        RATE_CARD.reservedIaas.billedHoursPerMonth +
        storageRs +
        transferRs,
    );

    for (let r = 0; r <= sim.peakInstances; r++) {
      const reservedComputeRs = roundTo(
        r * discountedHourly * RATE_CARD.reservedIaas.billedHoursPerMonth,
      );

      let dailyBurstInstanceHours = 0;
      let maxBurst = 0;
      for (const row of sim.rows) {
        const burst = Math.max(0, row.runningInstances - r);
        dailyBurstInstanceHours += burst;
        if (burst > maxBurst) {
          maxBurst = burst;
        }
      }

      const onDemandBurstComputeRs = roundTo(
        dailyBurstInstanceHours *
          vm.hourlyRateRs *
          SYSTEM_PARAMETERS.daysPerMonth,
      );
      const totalRs = roundTo(
        reservedComputeRs + onDemandBurstComputeRs + storageRs + transferRs,
      );
      const bestPure = Math.min(pureOnDemandTotalRs, pureReservedTotalRs);
      const savingsVsBestPureRs = roundTo(Math.max(0, bestPure - totalRs));

      if (!best || totalRs < best.totalRs) {
        best = {
          vmSize,
          vmLabel: vm.name,
          reservedInstances: r,
          maxOnDemandBurstInstances: maxBurst,
          reservedComputeRs,
          onDemandBurstComputeRs,
          storageRs,
          transferRs,
          totalRs,
          pureOnDemandTotalRs,
          pureReservedTotalRs,
          savingsVsBestPureRs,
        };
      }
    }
  }

  return best!;
}
