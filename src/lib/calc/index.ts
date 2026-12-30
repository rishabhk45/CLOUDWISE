export { formatPct, formatRs, roundTo } from "@/lib/calc/format";
export {
  calculateInstancesNeeded,
  calculatePeakInstances,
  getEffectiveCapacityRps,
} from "@/lib/calc/sizing";
export {
  calculateStorageCostRs,
  calculateTransferCostRs,
} from "@/lib/calc/ancillary";
export {
  calculateFixedPeakComputeMonthRs,
  calculateMoneySavedByScalingRs,
  calculateOverProvisioningWastePct,
} from "@/lib/calc/metrics";
export { simulateElasticity } from "@/lib/calc/elasticity";
export { calculateIaasOnDemandCost } from "@/lib/calc/iaas";
export { calculateReservedIaasCost } from "@/lib/calc/reserved";
export {
  getAllIaasTierEstimates,
  selectCheapestOnDemandVm,
  selectCheapestReservedVm,
} from "@/lib/calc/vm-selector";
export { calculatePaasCost } from "@/lib/calc/paas";
export { calculateSaasCost } from "@/lib/calc/saas";
export { calculateOnPremiseCost } from "@/lib/calc/on-premise";
export { estimateWorkload } from "@/lib/calc/estimate";
export {
  DECISION_RULES,
  recommendArchitecture,
} from "@/lib/calc/recommend";
export { WORKLOAD_TEMPLATES } from "@/lib/calc/templates";
export { calculateOnPremiseBreakeven } from "@/lib/calc/breakeven";
export { findCheapestHybridMix } from "@/lib/calc/hybrid-mix";
