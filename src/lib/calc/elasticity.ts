import { SYSTEM_PARAMETERS } from "@/config/cloudwise";
import { roundTo } from "@/lib/calc/format";
import {
  calculateFixedPeakComputeMonthRs,
  calculateMoneySavedByScalingRs,
  calculateOverProvisioningWastePct,
} from "@/lib/calc/metrics";
import {
  calculateInstancesNeeded,
  getEffectiveCapacityRps,
} from "@/lib/calc/sizing";
import type { ElasticitySummary, HourlySimulationRow } from "@/types/cloudwise";

export interface SimulationOptions {
  capacityRps: number;
  hourlyRateRs: number;
  /** Starting warm instances at hour 0 (defaults to minInstances = 1). */
  initialInstances?: number;
}

/**
 * Simulate 24-hour auto-scaling elasticity with a 1-hour scale-up delay.
 *
 * Rules from the CloudWise spec:
 * - needed[h] = max(minInstances, ceil(rps[h] / (capacityRps * 0.70)))
 * - Scale-up delay = 1 hour: instances launched to meet hour h-1's need
 *   serve traffic starting at hour h.
 * - Scale-down is immediate when needed[h] < readyInstances.
 * - SLA breach occurs whenever running[h] < needed[h].
 */
export function simulateElasticity(
  hourlyRps: readonly number[],
  options: SimulationOptions,
): ElasticitySummary {
  const {
    capacityRps,
    hourlyRateRs,
    initialInstances = SYSTEM_PARAMETERS.minInstances,
  } = options;

  if (hourlyRps.length !== SYSTEM_PARAMETERS.hoursPerDay) {
    throw new Error(
      `Expected exactly ${SYSTEM_PARAMETERS.hoursPerDay} hourly traffic values, received ${hourlyRps.length}`,
    );
  }

  const effectiveCapPerInstance = getEffectiveCapacityRps(capacityRps);
  const rows: HourlySimulationRow[] = [];
  const slaBreachHours: number[] = [];

  let readyInstances = Math.max(SYSTEM_PARAMETERS.minInstances, initialInstances);
  let peakInstances: number = SYSTEM_PARAMETERS.minInstances;
  let totalInstanceHoursPerDay = 0;
  let totalNeededInstanceHoursPerDay = 0;
  let dailyComputeRs = 0;

  for (let hour = 0; hour < hourlyRps.length; hour++) {
    const rps = Math.max(0, hourlyRps[hour]);
    const neededInstances = calculateInstancesNeeded(rps, capacityRps);

    if (neededInstances > peakInstances) {
      peakInstances = neededInstances;
    }

    // Because scale-up takes 1 hour, we can run at most readyInstances right now.
    // Scale-down happens immediately if demand dropped below readyInstances.
    const runningInstances = Math.max(
      SYSTEM_PARAMETERS.minInstances,
      Math.min(neededInstances, readyInstances),
    );

    const effectiveCapacityRps = roundTo(
      runningInstances * effectiveCapPerInstance,
      2,
    );
    const slaBreach = runningInstances < neededInstances;
    const unservedRps = slaBreach
      ? roundTo(Math.max(0, rps - effectiveCapacityRps), 2)
      : 0;
    const overProvisionedInstances = Math.max(
      0,
      runningInstances - neededInstances,
    );
    const hourlyComputeRs = roundTo(runningInstances * hourlyRateRs, 2);

    if (slaBreach) {
      slaBreachHours.push(hour);
    }

    totalInstanceHoursPerDay += runningInstances;
    totalNeededInstanceHoursPerDay += neededInstances;
    dailyComputeRs += runningInstances * hourlyRateRs;

    rows.push({
      hour,
      rps,
      neededInstances,
      runningInstances,
      effectiveCapacityRps,
      slaBreach,
      unservedRps,
      overProvisionedInstances,
      hourlyComputeRs,
    });

    // Instances requested during this hour come online for the next hour.
    readyInstances = neededInstances;
  }

  const fixedPeakInstanceHoursPerDay =
    peakInstances * SYSTEM_PARAMETERS.hoursPerDay;
  const overProvisioningWastePct = calculateOverProvisioningWastePct(
    totalNeededInstanceHoursPerDay,
    fixedPeakInstanceHoursPerDay,
  );
  const scalingComputeCostMonthRs = roundTo(
    dailyComputeRs * SYSTEM_PARAMETERS.daysPerMonth,
  );
  const fixedPeakComputeCostMonthRs = calculateFixedPeakComputeMonthRs(
    peakInstances,
    hourlyRateRs,
  );
  const moneySavedByScalingRs = calculateMoneySavedByScalingRs(
    fixedPeakComputeCostMonthRs,
    scalingComputeCostMonthRs,
  );

  return {
    rows,
    peakInstances,
    totalInstanceHoursPerDay,
    fixedPeakInstanceHoursPerDay,
    overProvisioningWastePct,
    scalingComputeCostMonthRs,
    fixedPeakComputeCostMonthRs,
    moneySavedByScalingRs,
    slaBreachHours,
  };
}
