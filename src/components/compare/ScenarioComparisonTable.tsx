import type { StoredScenario } from "@/db/scenarios";
import { formatPct, formatRs } from "@/lib/calc/format";
import { Card } from "@/components/ui/Card";

interface ScenarioComparisonTableProps {
  left: StoredScenario;
  right: StoredScenario;
}

export function ScenarioComparisonTable({
  left,
  right,
}: ScenarioComparisonTableProps) {
  const diff = right.cheapestTotalRs - left.cheapestTotalRs;
  const rows: Array<{ label: string; a: string; b: string }> = [
    { label: "Active Users", a: String(left.users), b: String(right.users) },
    {
      label: "Storage (GB)",
      a: `${left.workload.storageGb} GB`,
      b: `${right.workload.storageGb} GB`,
    },
    {
      label: "Data Transfer Out (GB)",
      a: `${left.workload.dataOutGb} GB`,
      b: `${right.workload.dataOutGb} GB`,
    },
    {
      label: "OS-Level Control",
      a: left.osControlNeeded ? "Yes" : "No",
      b: right.osControlNeeded ? "Yes" : "No",
    },
    {
      label: "Data On Campus",
      a: left.dataOnCampus ? "Yes" : "No",
      b: right.dataOnCampus ? "Yes" : "No",
    },
    {
      label: "Recommended Service",
      a: left.serviceModel,
      b: right.serviceModel,
    },
    {
      label: "Recommended Deployment",
      a: left.deploymentModel,
      b: right.deploymentModel,
    },
    {
      label: "Cheapest Model",
      a: left.cheapestModel,
      b: right.cheapestModel,
    },
    {
      label: "Cheapest Monthly Cost",
      a: formatRs(left.cheapestTotalRs),
      b: formatRs(right.cheapestTotalRs),
    },
    {
      label: "Over-Provisioning Waste",
      a: formatPct(left.overProvisioningWastePct),
      b: formatPct(right.overProvisioningWastePct),
    },
    {
      label: "Money Saved by Scaling",
      a: formatRs(left.moneySavedRs),
      b: formatRs(right.moneySavedRs),
    },
    {
      label: "SLA Breach Hours",
      a: `${left.slaBreachCount} / 24`,
      b: `${right.slaBreachCount} / 24`,
    },
  ];

  return (
    <Card className="overflow-hidden p-0 sm:p-0">
      <div className="border-b border-border px-5 py-4 sm:px-6">
        <h3 className="text-base font-semibold text-foreground">
          Side-by-Side Comparison
        </h3>
        <p className="text-xs text-muted">
          Monthly cost delta (B − A):{" "}
          <strong className={diff > 0 ? "text-danger" : "text-success"}>
            {diff >= 0 ? `+${formatRs(diff)}` : formatRs(diff)}
          </strong>
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] text-left text-sm">
          <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">Metric</th>
              <th className="px-4 py-3 font-medium">{left.name}</th>
              <th className="px-5 py-3 font-medium">{right.name}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr key={row.label} className="hover:bg-surface-muted/40">
                <td className="px-5 py-3 font-medium text-muted">{row.label}</td>
                <td className="px-4 py-3 font-medium text-foreground">{row.a}</td>
                <td className="px-5 py-3 font-medium text-foreground">{row.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
