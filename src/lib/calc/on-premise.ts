import { RATE_CARD } from "@/config/cloudwise";
import {
  calculateStorageCostRs,
  calculateTransferCostRs,
} from "@/lib/calc/ancillary";
import { roundTo } from "@/lib/calc/format";
import { calculatePeakInstances } from "@/lib/calc/sizing";
import type { CostBreakdown, WorkloadInput } from "@/types/cloudwise";

export interface OnPremiseResult {
  serverCount: number;
  monthlyAmortizedCapexRs: number;
  monthlyOpexRs: number;
  totalUpfrontCapexRs: number;
  breakdown: CostBreakdown;
}

/**
 * Calculate amortized monthly on-premise cost:
 * - Each server equals VM Large (400 req/s)
 * - Rs 240,000 one-time CapEx amortized over 36 months + Rs 3,000/month OpEx per server
 * - Storage & outbound transfer shown separately at ABES rate card rates for apples-to-apples comparison
 */
export function calculateOnPremiseCost(
  workload: WorkloadInput,
): OnPremiseResult {
  const { capacityRps, upfrontCostRs, amortizationMonths, monthlyOperatingCostRs } =
    RATE_CARD.onPremise;

  const serverCount = calculatePeakInstances(workload.hourlyRps, capacityRps);
  const totalUpfrontCapexRs = roundTo(serverCount * upfrontCostRs);
  const monthlyAmortizedCapexRs = roundTo(
    (serverCount * upfrontCostRs) / amortizationMonths,
  );
  const monthlyOpexRs = roundTo(serverCount * monthlyOperatingCostRs);
  const computeRs = roundTo(monthlyAmortizedCapexRs + monthlyOpexRs);
  const storageRs = calculateStorageCostRs(workload.storageGb);
  const transferRs = calculateTransferCostRs(workload.dataOutGb);
  const totalRs = roundTo(computeRs + storageRs + transferRs);

  return {
    serverCount,
    monthlyAmortizedCapexRs,
    monthlyOpexRs,
    totalUpfrontCapexRs,
    breakdown: {
      model: "on-premise",
      label: `${RATE_CARD.onPremise.name} (${serverCount} × 400 req/s)`,
      computeRs,
      storageRs,
      transferRs,
      totalRs,
      notes: `Rs ${monthlyAmortizedCapexRs.toFixed(2)} CapEx/mo (36m) + Rs ${monthlyOpexRs} OpEx/mo`,
    },
  };
}
