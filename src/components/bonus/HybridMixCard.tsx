import { Sparkles } from "lucide-react";
import { formatRs } from "@/lib/calc/format";
import type { HybridMixResult } from "@/lib/calc/hybrid-mix";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface HybridMixCardProps {
  mix: HybridMixResult;
}

export function HybridMixCard({ mix }: HybridMixCardProps) {
  return (
    <Card className="border-accent/30 bg-gradient-to-br from-surface to-accent/5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent">
            <Sparkles className="h-4 w-4" />
            Optimal Reserved + On-Demand Mix
          </div>
          <h3 className="text-lg font-bold text-foreground">
            {mix.reservedInstances} Reserved + up to{" "}
            {mix.maxOnDemandBurstInstances} On-Demand ({mix.vmLabel})
          </h3>
        </div>
        <Badge tone="success">
          Saves {formatRs(mix.savingsVsBestPureRs)}/mo vs best pure IaaS
        </Badge>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-border bg-surface p-3">
          <p className="text-xs text-muted">Reserved Compute</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
            {formatRs(mix.reservedComputeRs)}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-3">
          <p className="text-xs text-muted">On-Demand Burst</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
            {formatRs(mix.onDemandBurstComputeRs)}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-3">
          <p className="text-xs text-muted">Storage + Transfer</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
            {formatRs(mix.storageRs + mix.transferRs)}
          </p>
        </div>
        <div className="rounded-lg border border-accent/30 bg-accent/10 p-3">
          <p className="text-xs font-medium text-accent">Hybrid Monthly Total</p>
          <p className="mt-0.5 font-mono text-base font-bold text-foreground">
            {formatRs(mix.totalRs)}
          </p>
        </div>
      </div>
    </Card>
  );
}
