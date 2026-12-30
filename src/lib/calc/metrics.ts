import { SYSTEM_PARAMETERS } from "@/config/cloudwise";
import { roundTo } from "@/lib/calc/format";

/**
 * Over-provisioning waste % of fixed-peak provisioning compared to actual
 * dynamic instance-hours needed:
 *   ((fixedPeakHours - neededHours) / fixedPeakHours) * 100
 */
export function calculateOverProvisioningWastePct(
  totalNeededInstanceHoursPerDay: number,
  fixedPeakInstanceHoursPerDay: number,
): number {
  if (fixedPeakInstanceHoursPerDay <= 0) {
    return 0;
  }
  const wasted = Math.max(
    0,
    fixedPeakInstanceHoursPerDay - totalNeededInstanceHoursPerDay,
  );
  return roundTo((wasted / fixedPeakInstanceHoursPerDay) * 100, 2);
}

/** Monthly compute cost (30 days) when running a fixed peak number of instances all day. */
export function calculateFixedPeakComputeMonthRs(
  peakInstances: number,
  hourlyRateRs: number,
): number {
  return roundTo(peakInstances * hourlyRateRs * SYSTEM_PARAMETERS.hoursPerMonth);
}

/** Monthly money saved by elastic scaling compared to fixed-peak provisioning. */
export function calculateMoneySavedByScalingRs(
  fixedPeakComputeCostMonthRs: number,
  scalingComputeCostMonthRs: number,
): number {
  return roundTo(fixedPeakComputeCostMonthRs - scalingComputeCostMonthRs);
}
