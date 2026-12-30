import { SYSTEM_PARAMETERS } from "@/config/cloudwise";

/** Effective req/s capacity of one instance after applying target utilisation (70%). */
export function getEffectiveCapacityRps(capacityRps: number): number {
  if (capacityRps <= 0) {
    throw new Error("capacityRps must be greater than 0");
  }
  return capacityRps * SYSTEM_PARAMETERS.targetUtilisation;
}

/**
 * Compute instances needed for a given RPS:
 *   ceil(rps / (capacityRps * targetUtilisation)), never below minInstances (1).
 */
export function calculateInstancesNeeded(
  rps: number,
  capacityRps: number,
): number {
  const safeRps = Math.max(0, rps);
  const effectiveCap = getEffectiveCapacityRps(capacityRps);
  const raw = Math.ceil(safeRps / effectiveCap);
  return Math.max(SYSTEM_PARAMETERS.minInstances, raw);
}

/** Compute the peak instances needed across a 24-hour RPS profile. */
export function calculatePeakInstances(
  hourlyRps: readonly number[],
  capacityRps: number,
): number {
  let peak: number = SYSTEM_PARAMETERS.minInstances;
  for (const rps of hourlyRps) {
    const needed = calculateInstancesNeeded(rps, capacityRps);
    if (needed > peak) {
      peak = needed;
    }
  }
  return peak;
}
