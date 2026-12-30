import { CheckCircle2, Compass } from "lucide-react";
import type { Recommendation } from "@/types/cloudwise";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface RecommendationCardProps {
  recommendation: Recommendation;
}

export function RecommendationCard({ recommendation }: RecommendationCardProps) {
  return (
    <Card className="border-primary/30 bg-gradient-to-br from-surface to-primary/5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
            <Compass className="h-4 w-4" />
            Recommended Architecture
          </div>
          <h2 className="text-xl font-bold text-foreground">
            {recommendation.serviceModel} on{" "}
            <span className="capitalize">{recommendation.deploymentModel}</span>{" "}
            Cloud
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="primary">Service: {recommendation.serviceModel}</Badge>
          <Badge tone="accent">
            Deployment: {recommendation.deploymentModel}
          </Badge>
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {recommendation.reasons.map((reason, idx) => (
          <li key={idx} className="flex items-start gap-2.5 text-sm text-foreground">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <span>{reason}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
