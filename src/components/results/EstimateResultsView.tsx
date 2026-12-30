import type { EstimateSummary } from "@/lib/calc/estimate";
import { RecommendationCard } from "@/components/results/RecommendationCard";
import { CostSummaryCards } from "@/components/results/CostSummaryCards";
import { CostComparisonTable } from "@/components/results/CostComparisonTable";
import { ElasticityChart } from "@/components/results/ElasticityChart";
import { SlaBreachList } from "@/components/results/SlaBreachList";
import { SaveScenarioButton } from "@/components/results/SaveScenarioButton";

interface EstimateResultsViewProps {
  estimate: EstimateSummary;
  showSaveButton?: boolean;
}

export function EstimateResultsView({
  estimate,
  showSaveButton = true,
}: EstimateResultsViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {estimate.workload.name || "Workload Estimate"}
          </h2>
          <p className="text-sm text-muted">
            {estimate.workload.users} users · {estimate.workload.storageGb} GB
            storage · {estimate.workload.dataOutGb} GB outbound transfer
          </p>
        </div>
        {showSaveButton && <SaveScenarioButton workload={estimate.workload} />}
      </div>

      <CostSummaryCards estimate={estimate} />
      <RecommendationCard recommendation={estimate.recommendation} />
      <CostComparisonTable
        breakdowns={estimate.breakdowns}
        cheapestModelKey={estimate.cheapestModel.model}
      />
      <ElasticityChart simulation={estimate.iaasElasticity} />
      <SlaBreachList simulation={estimate.iaasElasticity} />
    </div>
  );
}
