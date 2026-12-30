import { roundTo } from "@/lib/calc/format";
import type { EstimateSummary } from "@/lib/calc/estimate";

export interface BreakevenPoint {
  month: number;
  onPremiseCumulativeRs: number;
  onDemandIaasCumulativeRs: number;
  reservedIaasCumulativeRs: number;
  paasCumulativeRs: number;
}

export interface BreakevenAnalysis {
  points: BreakevenPoint[];
  breakEvenMonthVsOnDemand: number | null;
  breakEvenMonthVsReserved: number | null;
  breakEvenMonthVsPaas: number | null;
  horizonMonths: number;
}

/**
 * Compute cumulative cash outflow from month 1 to `horizonMonths` (default 48)
 * comparing On-Premise upfront CapEx + monthly OpEx against cloud monthly bills.
 */
export function calculateOnPremiseBreakeven(
  estimate: EstimateSummary,
  horizonMonths = 48,
): BreakevenAnalysis {
  const onDemandRow = estimate.breakdowns.find((b) =>
    b.model.startsWith("iaas-on-demand"),
  );
  const reservedRow = estimate.breakdowns.find((b) =>
    b.model.startsWith("iaas-reserved"),
  );
  const paasRow = estimate.breakdowns.find((b) => b.model === "paas");
  const onPremRow = estimate.breakdowns.find((b) => b.model === "on-premise");

  const upfront = estimate.onPremiseDetails.totalUpfrontCapexRs;
  const onPremMonthlyRunning =
    estimate.onPremiseDetails.monthlyOpexRs +
    (onPremRow?.storageRs ?? 0) +
    (onPremRow?.transferRs ?? 0);

  const onDemandMonthly = onDemandRow?.totalRs ?? 0;
  const reservedMonthly = reservedRow?.totalRs ?? 0;
  const paasMonthly = paasRow?.totalRs ?? 0;

  const points: BreakevenPoint[] = [];
  let breakEvenMonthVsOnDemand: number | null = null;
  let breakEvenMonthVsReserved: number | null = null;
  let breakEvenMonthVsPaas: number | null = null;

  for (let month = 1; month <= horizonMonths; month++) {
    const onPremCum = roundTo(upfront + month * onPremMonthlyRunning);
    const odCum = roundTo(month * onDemandMonthly);
    const resCum = roundTo(month * reservedMonthly);
    const paasCum = roundTo(month * paasMonthly);

    if (breakEvenMonthVsOnDemand === null && onPremCum <= odCum) {
      breakEvenMonthVsOnDemand = month;
    }
    if (breakEvenMonthVsReserved === null && onPremCum <= resCum) {
      breakEvenMonthVsReserved = month;
    }
    if (breakEvenMonthVsPaas === null && onPremCum <= paasCum) {
      breakEvenMonthVsPaas = month;
    }

    points.push({
      month,
      onPremiseCumulativeRs: onPremCum,
      onDemandIaasCumulativeRs: odCum,
      reservedIaasCumulativeRs: resCum,
      paasCumulativeRs: paasCum,
    });
  }

  return {
    points,
    breakEvenMonthVsOnDemand,
    breakEvenMonthVsReserved,
    breakEvenMonthVsPaas,
    horizonMonths,
  };
}
