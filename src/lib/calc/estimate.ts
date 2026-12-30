import type { VmSizeId } from "@/config/cloudwise";
import { calculateIaasOnDemandCost } from "@/lib/calc/iaas";
import { calculateOnPremiseCost } from "@/lib/calc/on-premise";
import { calculatePaasCost } from "@/lib/calc/paas";
import { recommendArchitecture } from "@/lib/calc/recommend";
import { calculateReservedIaasCost } from "@/lib/calc/reserved";
import { calculateSaasCost } from "@/lib/calc/saas";
import {
  getAllIaasTierEstimates,
  selectCheapestOnDemandVm,
  selectCheapestReservedVm,
} from "@/lib/calc/vm-selector";
import type {
  CostBreakdown,
  ElasticitySummary,
  Recommendation,
  WorkloadInput,
} from "@/types/cloudwise";

export interface EstimateSummary {
  workload: WorkloadInput;
  selectedVmSize: VmSizeId;
  breakdowns: CostBreakdown[];
  cheapestModel: CostBreakdown;
  iaasElasticity: ElasticitySummary;
  paasElasticity: ElasticitySummary;
  onPremiseDetails: {
    serverCount: number;
    monthlyAmortizedCapexRs: number;
    monthlyOpexRs: number;
    totalUpfrontCapexRs: number;
  };
  iaasTiers: ReturnType<typeof getAllIaasTierEstimates>;
  recommendation: Recommendation;
}

/** Run the complete CloudWise cost estimate, elasticity simulation, and recommendation. */
export function estimateWorkload(workload: WorkloadInput): EstimateSummary {
  const onDemand = workload.preferredVmSize
    ? calculateIaasOnDemandCost(workload, workload.preferredVmSize)
    : selectCheapestOnDemandVm(workload);

  const reserved = workload.preferredVmSize
    ? calculateReservedIaasCost(workload, workload.preferredVmSize)
    : selectCheapestReservedVm(workload);

  const paas = calculatePaasCost(workload);
  const saas = calculateSaasCost(workload);
  const onPremise = calculateOnPremiseCost(workload);

  const breakdowns: CostBreakdown[] = [
    onDemand.breakdown,
    reserved.breakdown,
    paas.breakdown,
    saas,
    onPremise.breakdown,
  ];

  const cheapestModel = breakdowns.reduce((best, current) =>
    current.totalRs < best.totalRs ? current : best,
  );

  const recommendation = recommendArchitecture(workload, {
    iaasTotalRs: Math.min(onDemand.breakdown.totalRs, reserved.breakdown.totalRs),
    paasTotalRs: paas.breakdown.totalRs,
    saasTotalRs: saas.totalRs,
    onPremiseTotalRs: onPremise.breakdown.totalRs,
    iaasWastePct: onDemand.simulation.overProvisioningWastePct,
  });

  return {
    workload,
    selectedVmSize: onDemand.vmSize,
    breakdowns,
    cheapestModel,
    iaasElasticity: onDemand.simulation,
    paasElasticity: paas.simulation,
    onPremiseDetails: {
      serverCount: onPremise.serverCount,
      monthlyAmortizedCapexRs: onPremise.monthlyAmortizedCapexRs,
      monthlyOpexRs: onPremise.monthlyOpexRs,
      totalUpfrontCapexRs: onPremise.totalUpfrontCapexRs,
    },
    iaasTiers: getAllIaasTierEstimates(workload),
    recommendation,
  };
}
