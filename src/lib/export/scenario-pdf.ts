import { jsPDF } from "jspdf";
import { APP_CONFIG } from "@/config/cloudwise";
import { calculateOnPremiseBreakeven } from "@/lib/calc/breakeven";
import type { EstimateSummary } from "@/lib/calc/estimate";
import { formatPct, formatRs } from "@/lib/calc/format";
import { findCheapestHybridMix } from "@/lib/calc/hybrid-mix";
import { slugifyScenarioName } from "@/lib/export/slug";

/**
 * Generate and download a crisp PDF summary report for any CloudWise scenario.
 * Runs 100% client-side with zero server cost or headless Chromium bloat.
 */
export function downloadScenarioPdf(estimate: EstimateSummary): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const mix = findCheapestHybridMix(estimate.workload);
  const breakeven = calculateOnPremiseBreakeven(estimate);

  let y = 48;
  const left = 48;
  const line = (text: string, size = 10, bold = false, color: [number, number, number] = [15, 23, 42]) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const wrapped = doc.splitTextToSize(text, 500);
    doc.text(wrapped, left, y);
    y += wrapped.length * (size + 4) + 2;
    if (y > 760) {
      doc.addPage();
      y = 48;
    }
  };

  line(`${APP_CONFIG.name} — Scenario Cost Report`, 18, true, [15, 76, 129]);
  line(`Scenario: ${estimate.workload.name || "Untitled Workload"}`, 11, true);
  line(
    `Users: ${estimate.workload.users} | Storage: ${estimate.workload.storageGb} GB | Data Out: ${estimate.workload.dataOutGb} GB | OS Control: ${estimate.workload.osControlNeeded ? "Yes" : "No"} | On-Campus: ${estimate.workload.dataOnCampus ? "Yes" : "No"}`,
    9,
    false,
    [71, 85, 105],
  );
  y += 10;

  line("Recommendation", 13, true, [15, 76, 129]);
  line(
    `${estimate.recommendation.serviceModel} on ${estimate.recommendation.deploymentModel.toUpperCase()} cloud`,
    11,
    true,
  );
  for (const reason of estimate.recommendation.reasons) {
    line(`• ${reason}`, 9.5);
  }
  y += 10;

  line("Monthly Cost Breakdown (30 Days / 720 Hours)", 13, true, [15, 76, 129]);
  for (const b of estimate.breakdowns) {
    line(
      `${b.label}: Total ${formatRs(b.totalRs)} (Compute ${formatRs(b.computeRs)}, Storage ${formatRs(b.storageRs)}, Transfer ${formatRs(b.transferRs)})`,
      9.5,
      b.model === estimate.cheapestModel.model,
    );
  }
  y += 10;

  line("Elasticity & SLA Summary", 13, true, [15, 76, 129]);
  line(
    `Over-provisioning waste: ${formatPct(estimate.iaasElasticity.overProvisioningWastePct)} | Monthly savings vs fixed peak: ${formatRs(estimate.iaasElasticity.moneySavedByScalingRs)}`,
    9.5,
  );
  line(
    `SLA breach hours (${estimate.iaasElasticity.slaBreachHours.length}/24): ${
      estimate.iaasElasticity.slaBreachHours.length > 0
        ? estimate.iaasElasticity.slaBreachHours.map((h) => `${String(h).padStart(2, "0")}:00`).join(", ")
        : "None"
    }`,
    9.5,
  );
  y += 10;

  line("Bonus Optimization Insights", 13, true, [15, 76, 129]);
  line(
    `Optimal Reserved + On-Demand Mix: ${mix.reservedInstances} reserved + up to ${mix.maxOnDemandBurstInstances} on-demand (${mix.vmLabel}) = ${formatRs(mix.totalRs)}/month (saves ${formatRs(mix.savingsVsBestPureRs)}/mo vs best pure option).`,
    9.5,
  );
  line(
    `On-Premise Break-Even (48-month horizon): vs On-Demand IaaS = ${breakeven.breakEvenMonthVsOnDemand ? `Month ${breakeven.breakEvenMonthVsOnDemand}` : "> 48 months"} | vs Reserved IaaS = ${breakeven.breakEvenMonthVsReserved ? `Month ${breakeven.breakEvenMonthVsReserved}` : "> 48 months"}`,
    9.5,
  );

  doc.save(`cloudwise-${slugifyScenarioName(estimate.workload.name)}.pdf`);
}
