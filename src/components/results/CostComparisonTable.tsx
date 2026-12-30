import { formatRs } from "@/lib/calc/format";
import type { CostBreakdown } from "@/types/cloudwise";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface CostComparisonTableProps {
  breakdowns: CostBreakdown[];
  cheapestModelKey: string;
}

export function CostComparisonTable({
  breakdowns,
  cheapestModelKey,
}: CostComparisonTableProps) {
  return (
    <Card className="overflow-hidden p-0 sm:p-0">
      <div className="border-b border-border px-5 py-4 sm:px-6">
        <h3 className="text-base font-semibold text-foreground">
          Monthly Cost Comparison (30 Days / 720 Hours)
        </h3>
        <p className="text-xs text-muted">
          Compute, storage (Rs 2/GB-month), and outbound data transfer (Rs 5/GB) shown separately.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-3 font-medium sm:px-6">Model</th>
              <th className="px-4 py-3 text-right font-medium">Compute</th>
              <th className="px-4 py-3 text-right font-medium">Storage</th>
              <th className="px-4 py-3 text-right font-medium">Transfer</th>
              <th className="px-5 py-3 text-right font-medium sm:px-6">
                Total / Month
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {breakdowns.map((row) => {
              const isCheapest = row.model === cheapestModelKey;
              return (
                <tr
                  key={row.model}
                  className={isCheapest ? "bg-success/5" : "hover:bg-surface-muted/40"}
                >
                  <td className="px-5 py-3.5 sm:px-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-foreground">
                        {row.label}
                      </span>
                      {isCheapest && <Badge tone="success">Cheapest</Badge>}
                    </div>
                    {row.notes && (
                      <p className="mt-0.5 text-xs text-muted">{row.notes}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-foreground">
                    {formatRs(row.computeRs)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-foreground">
                    {formatRs(row.storageRs)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-foreground">
                    {formatRs(row.transferRs)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-sm font-bold text-primary sm:px-6">
                    {formatRs(row.totalRs)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
