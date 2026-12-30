import { RATE_CARD } from "@/config/cloudwise";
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

export interface PaasResult {
  breakdown: CostBreakdown;
  simulation: ElasticitySummary;
}

/** Calculate monthly PaaS cost (Rs 6/hr, 150 req/s per instance, scales 1 at a time). */
export function calculatePaasCost(workload: WorkloadInput): PaasResult {
  const simulation = simulateElasticity(workload.hourlyRps, {
    capacityRps: RATE_CARD.paas.capacityRps,
    hourlyRateRs: RATE_CARD.paas.hourlyRateRs,
  });

  const computeRs = simulation.scalingComputeCostMonthRs;
  const storageRs = calculateStorageCostRs(workload.storageGb);
  const transferRs = calculateTransferCostRs(workload.dataOutGb);
  const totalRs = roundTo(computeRs + storageRs + transferRs);

  return {
    simulation,
    breakdown: {
      model: "paas",
      label: `${RATE_CARD.paas.name} (150 req/s)`,
      computeRs,
      storageRs,
      transferRs,
      totalRs,
      notes: `Peak ${simulation.peakInstances} instance(s), ${simulation.slaBreachHours.length} SLA breach hr(s)`,
    },
  };
}
