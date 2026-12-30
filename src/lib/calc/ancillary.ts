import { RATE_CARD } from "@/config/cloudwise";
import { roundTo } from "@/lib/calc/format";

/** Monthly storage cost: storageGb * Rs 2 per GB-month. */
export function calculateStorageCostRs(storageGb: number): number {
  return roundTo(Math.max(0, storageGb) * RATE_CARD.storage.ratePerGbMonthRs);
}

/** Monthly outbound data transfer cost: dataOutGb * Rs 5 per GB. */
export function calculateTransferCostRs(dataOutGb: number): number {
  return roundTo(
    Math.max(0, dataOutGb) * RATE_CARD.dataTransferOut.ratePerGbRs,
  );
}
