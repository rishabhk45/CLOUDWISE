import { APP_CONFIG } from "@/config/cloudwise";

/** Round a number to the specified decimal places (default 2) using standard half-up rounding. */
export function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/** Format an INR amount for display, e.g. "Rs 12,345.67". */
export function formatRs(value: number): string {
  const rounded = roundTo(value, 2);
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rounded);
  return `${APP_CONFIG.currencyLabel} ${formatted}`;
}

/** Format a percentage for display, e.g. "42.5%". */
export function formatPct(value: number, decimals = 1): string {
  return `${roundTo(value, decimals)}%`;
}
