import { formatPct, formatRs } from "@/lib/calc/format";
import type { EstimateSummary } from "@/lib/calc/estimate";

interface CostSummaryCardsProps {
  estimate: EstimateSummary;
}

export function CostSummaryCards({ estimate }: CostSummaryCardsProps) {
  const breachCount = estimate.iaasElasticity.slaBreachHours.length;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          Cheapest Option
        </p>
        <p className="mt-1 text-2xl font-bold text-primary">
          {formatRs(estimate.cheapestModel.totalRs)}
        </p>
        <p className="mt-1 text-xs text-muted truncate">
          {estimate.cheapestModel.label}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          Over-Provisioning Waste
        </p>
        <p className="mt-1 text-2xl font-bold text-warning">
          {formatPct(estimate.iaasElasticity.overProvisioningWastePct)}
        </p>
        <p className="mt-1 text-xs text-muted">
          Fixed peak vs actual needed
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          Saved by Scaling
        </p>
        <p className="mt-1 text-2xl font-bold text-success">
          {formatRs(estimate.iaasElasticity.moneySavedByScalingRs)}
        </p>
        <p className="mt-1 text-xs text-muted">
          Monthly vs fixed-peak IaaS ({estimate.selectedVmSize})
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          SLA Breach Hours
        </p>
        <p
          className={`mt-1 text-2xl font-bold ${
            breachCount > 0 ? "text-danger" : "text-success"
          }`}
        >
          {breachCount} / 24 hrs
        </p>
        <p className="mt-1 text-xs text-muted">
          With 1-hr scale-up delay
        </p>
      </div>
    </div>
  );
}
