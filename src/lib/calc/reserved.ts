import { IAAS_VM_TIERS, RATE_CARD, type VmSizeId } from "@/config/cloudwise";
import {
  calculateStorageCostRs,
  calculateTransferCostRs,
} from "@/lib/calc/ancillary";
import { roundTo } from "@/lib/calc/format";
import { calculatePeakInstances } from "@/lib/calc/sizing";
import type { CostBreakdown, WorkloadInput } from "@/types/cloudwise";

export interface ReservedIaasResult {
  vmSize: VmSizeId;
  reservedInstances: number;
  discountedHourlyRateRs: number;
  breakdown: CostBreakdown;
}

/**
 * Calculate monthly Reserved IaaS cost:
 * - 40% discount on any VM size
 * - Charged for all 720 hours of a 30-day month
 * - Sized to peak instances so zero SLA breaches occur
 */
export function calculateReservedIaasCost(
  workload: WorkloadInput,
  vmSize: VmSizeId,
): ReservedIaasResult {
  const vm = IAAS_VM_TIERS[vmSize];
  const reservedInstances = calculatePeakInstances(
    workload.hourlyRps,
    vm.capacityRps,
  );
  const discountedHourlyRateRs = roundTo(
    vm.hourlyRateRs * RATE_CARD.reservedIaas.priceMultiplier,
    4,
  );
  const computeRs = roundTo(
    reservedInstances *
      discountedHourlyRateRs *
      RATE_CARD.reservedIaas.billedHoursPerMonth,
  );
  const storageRs = calculateStorageCostRs(workload.storageGb);
  const transferRs = calculateTransferCostRs(workload.dataOutGb);
  const totalRs = roundTo(computeRs + storageRs + transferRs);

  return {
    vmSize,
    reservedInstances,
    discountedHourlyRateRs,
    breakdown: {
      model: `iaas-reserved-${vmSize}`,
      label: `Reserved ${vm.name} (40% off, 720h)`,
      computeRs,
      storageRs,
      transferRs,
      totalRs,
      notes: `${reservedInstances} reserved instance(s) @ Rs ${roundTo(discountedHourlyRateRs, 2)}/hr × 720 hrs`,
    },
  };
}
