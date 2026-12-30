import { RATE_CARD } from "@/config/cloudwise";
import {
  calculateStorageCostRs,
  calculateTransferCostRs,
} from "@/lib/calc/ancillary";
import { roundTo } from "@/lib/calc/format";
import type { CostBreakdown, WorkloadInput } from "@/types/cloudwise";

/**
 * Calculate monthly SaaS cost:
 * - Rs 150 per user per month, unlimited capacity (no SLA breach)
 * - Storage and outbound data transfer shown separately per spec
 */
export function calculateSaasCost(workload: WorkloadInput): CostBreakdown {
  const computeRs = roundTo(
    Math.max(0, workload.users) * RATE_CARD.saas.monthlyRatePerUserRs,
  );
  const storageRs = calculateStorageCostRs(workload.storageGb);
  const transferRs = calculateTransferCostRs(workload.dataOutGb);
  const totalRs = roundTo(computeRs + storageRs + transferRs);

  return {
    model: "saas",
    label: `${RATE_CARD.saas.name} (Rs ${RATE_CARD.saas.monthlyRatePerUserRs}/user)`,
    computeRs,
    storageRs,
    transferRs,
    totalRs,
    notes: `${workload.users} user(s), unlimited capacity`,
  };
}
