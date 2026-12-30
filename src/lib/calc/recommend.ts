import { SYSTEM_PARAMETERS } from "@/config/cloudwise";
import type {
  DeploymentModel,
  Recommendation,
  ServiceModel,
  WorkloadInput,
} from "@/types/cloudwise";

export interface RecommendationCostContext {
  iaasTotalRs: number;
  paasTotalRs: number;
  saasTotalRs: number;
  onPremiseTotalRs: number;
  iaasWastePct: number;
}

export interface DecisionRuleDoc {
  id: string;
  category: "Service Model" | "Deployment Model" | "Elasticity";
  condition: string;
  outcome: string;
  rationale: string;
}

/** Canonical list of rules displayed on the "How We Decide" page. */
export const DECISION_RULES: readonly DecisionRuleDoc[] = [
  {
    id: "SVC-1",
    category: "Service Model",
    condition: "OS-level control needed = true",
    outcome: "IaaS",
    rationale:
      "Only IaaS exposes the guest OS, kernel tuning, custom drivers, and firewall control.",
  },
  {
    id: "SVC-2",
    category: "Service Model",
    condition:
      "OS-level control = false AND data stays on campus = false AND SaaS is cheapest (or within 15% of PaaS)",
    outcome: "SaaS",
    rationale:
      "Eliminates server operations and scales with unlimited capacity when per-user pricing is competitive.",
  },
  {
    id: "SVC-3",
    category: "Service Model",
    condition: "OS-level control = false AND PaaS is cheaper than SaaS (or data on campus)",
    outcome: "PaaS",
    rationale:
      "Manages runtime patching and 1-instance-at-a-time auto-scaling without requiring raw VM administration.",
  },
  {
    id: "DEP-1",
    category: "Deployment Model",
    condition: "Data must stay on campus = true AND peak RPS > 280 OR burst waste >= 35%",
    outcome: "hybrid",
    rationale:
      "Keeps sensitive data on campus private infrastructure while bursting stateless traffic to public cloud.",
  },
  {
    id: "DEP-2",
    category: "Deployment Model",
    condition: "Data must stay on campus = true (steady traffic, <= 280 peak RPS)",
    outcome: "private",
    rationale:
      "Ensures strict data residency on campus-controlled hardware without public cloud dependency.",
  },
  {
    id: "DEP-3",
    category: "Deployment Model",
    condition:
      "Data on campus = false AND shared institutional workload (name mentions college/campus/university/community)",
    outcome: "community",
    rationale:
      "Shared multi-institution compliance and cost pooling suits community cloud deployments.",
  },
  {
    id: "DEP-4",
    category: "Deployment Model",
    condition: "Data on campus = false (default commercial/public workload)",
    outcome: "public",
    rationale:
      "Maximises elastic pay-per-hour savings with zero upfront hardware CapEx.",
  },
  {
    id: "ELAS-1",
    category: "Elasticity",
    condition: "Hourly capacity calculation",
    outcome: "max(1, ceil(RPS / (capacity × 0.70)))",
    rationale:
      "Maintains 30% headroom per instance and guarantees at least 1 running instance every hour.",
  },
  {
    id: "ELAS-2",
    category: "Elasticity",
    condition: "Scale-up delay",
    outcome: `${SYSTEM_PARAMETERS.scaleUpDelayHours} hour`,
    rationale:
      "New instances requested during a spike begin serving traffic in the following hour; shortfall hours are SLA breaches.",
  },
] as const;

/**
 * Rule-based service model and deployment model advisor.
 * Guarantees: dataOnCampus = true ALWAYS maps to "private" or "hybrid".
 */
export function recommendArchitecture(
  workload: WorkloadInput,
  costs: RecommendationCostContext,
): Recommendation {
  const reasons: string[] = [];
  const peakRps = Math.max(0, ...workload.hourlyRps);
  const avgRps =
    workload.hourlyRps.reduce((sum, r) => sum + Math.max(0, r), 0) /
    Math.max(1, workload.hourlyRps.length);
  const lowerName = (workload.name ?? "").toLowerCase();

  let serviceModel: ServiceModel;
  if (workload.osControlNeeded) {
    serviceModel = "IaaS";
    reasons.push(
      `OS-level control was requested, so IaaS is required for full VM and operating-system access (monthly best IaaS estimate: Rs ${costs.iaasTotalRs.toFixed(2)}).`,
    );
  } else if (
    !workload.dataOnCampus &&
    costs.saasTotalRs <= costs.paasTotalRs * 1.15 &&
    costs.saasTotalRs <= costs.iaasTotalRs * 1.15
  ) {
    serviceModel = "SaaS";
    reasons.push(
      `No OS-level control or on-campus data lock is needed, and SaaS (Rs ${costs.saasTotalRs.toFixed(2)}/mo for ${workload.users} users) is competitive with unlimited capacity.`,
    );
  } else {
    serviceModel = "PaaS";
    reasons.push(
      `No OS-level control is needed, and PaaS (Rs ${costs.paasTotalRs.toFixed(2)}/mo) avoids VM maintenance while scaling 1 instance at a time for an average ${avgRps.toFixed(1)} req/s workload.`,
    );
  }

  let deploymentModel: DeploymentModel;
  if (workload.dataOnCampus) {
    const needsBursting = peakRps > 280 || costs.iaasWastePct >= 35;
    if (needsBursting) {
      deploymentModel = "hybrid";
      reasons.push(
        `Data must stay on campus, and traffic peaks at ${peakRps} req/s with ${costs.iaasWastePct.toFixed(1)}% fixed-peak waste — a hybrid model keeps data on campus while bursting peak compute to the cloud.`,
      );
    } else {
      deploymentModel = "private";
      reasons.push(
        `Data must stay on campus and traffic stays steady (peak ${peakRps} req/s, ${costs.iaasWastePct.toFixed(1)}% waste), so a private on-campus deployment satisfies residency cleanly.`,
      );
    }
  } else if (
    /college|campus|university|consortium|community/.test(lowerName) &&
    workload.users >= 50
  ) {
    deploymentModel = "community";
    reasons.push(
      `Workload "${workload.name}" serves ${workload.users} institutional users without strict single-campus residency, making a shared community cloud a strong compliance and cost fit.`,
    );
  } else {
    deploymentModel = "public";
    reasons.push(
      `Data can run off-campus, so public cloud delivers elastic scaling (peak ${peakRps} req/s) with zero upfront server CapEx (vs Rs ${costs.onPremiseTotalRs.toFixed(2)}/mo amortized on-premise).`,
    );
  }

  if (workload.storageGb >= 1000) {
    reasons.push(
      `Large storage footprint (${workload.storageGb} GB at Rs 2/GB-month) contributes significantly to every model.`,
    );
  }

  return {
    serviceModel,
    deploymentModel,
    reasons,
  };
}
