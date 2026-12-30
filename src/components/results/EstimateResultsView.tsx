import { calculateOnPremiseBreakeven } from "@/lib/calc/breakeven";
import type { EstimateSummary } from "@/lib/calc/estimate";
import { findCheapestHybridMix } from "@/lib/calc/hybrid-mix";
import { BreakevenChart } from "@/components/bonus/BreakevenChart";
import { ExportPdfButton } from "@/components/bonus/ExportPdfButton";
import { HybridMixCard } from "@/components/bonus/HybridMixCard";
import { CostComparisonTable } from "@/components/results/CostComparisonTable";
import { CostSummaryCards } from "@/components/results/CostSummaryCards";
import { ElasticityChart } from "@/components/results/ElasticityChart";
import { RecommendationCard } from "@/components/results/RecommendationCard";
import { SaveScenarioButton } from "@/components/results/SaveScenarioButton";
import { SlaBreachList } from "@/components/results/SlaBreachList";

interface EstimateResultsViewProps {
  estimate: EstimateSummary;
  showSaveButton?: boolean;
}

export function EstimateResultsView({
  estimate,
  showSaveButton = true,
}: EstimateResultsViewProps) {
  const hybridMix = findCheapestHybridMix(estimate.workload);
  const breakeven = calculateOnPremiseBreakeven(estimate);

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
        <div className="flex flex-wrap items-center gap-2.5">
          <ExportPdfButton estimate={estimate} />
          {showSaveButton && <SaveScenarioButton workload={estimate.workload} />}
        </div>
      </div>

      <CostSummaryCards estimate={estimate} />
      <RecommendationCard recommendation={estimate.recommendation} />
      <CostComparisonTable
        breakdowns={estimate.breakdowns}
        cheapestModelKey={estimate.cheapestModel.model}
      />
      <HybridMixCard mix={hybridMix} />
      <ElasticityChart simulation={estimate.iaasElasticity} />
      <BreakevenChart analysis={breakeven} />
      <SlaBreachList simulation={estimate.iaasElasticity} />
    </div>
  );
}
