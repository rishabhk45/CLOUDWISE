import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ElasticitySummary } from "@/types/cloudwise";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface SlaBreachListProps {
  simulation: ElasticitySummary;
}

export function SlaBreachList({ simulation }: SlaBreachListProps) {
  const breachRows = simulation.rows.filter((row) => row.slaBreach);

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-foreground">
          SLA Breach Hours (1-Hour Scale-Up Delay)
        </h3>
        {breachRows.length === 0 ? (
          <Badge tone="success">No breaches</Badge>
        ) : (
          <Badge tone="danger">{breachRows.length} breach hour(s)</Badge>
        )}
      </div>

      {breachRows.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Capacity stayed ahead of demand in every hour of the 24-hour cycle.
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {breachRows.map((row) => (
            <div
              key={row.hour}
              className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger/5 p-3 text-xs"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
              <div className="space-y-0.5">
                <p className="font-semibold text-foreground">
                  Hour {String(row.hour).padStart(2, "0")}:00 ({row.rps} req/s)
                </p>
                <p className="text-muted">
                  Running <strong>{row.runningInstances}</strong> vs needed{" "}
                  <strong>{row.neededInstances}</strong> instance(s)
                </p>
                <p className="font-medium text-danger">
                  Unserved: {row.unservedRps} req/s
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
