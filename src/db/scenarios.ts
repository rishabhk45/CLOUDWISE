import { getSql } from "@/db/client";
import type { EstimateSummary } from "@/lib/calc/estimate";
import { generateScenarioId, isValidScenarioId } from "@/lib/scenarios/id";
import type {
  DeploymentModel,
  ServiceModel,
  WorkloadInput,
} from "@/types/cloudwise";

export interface ScenarioSummary {
  id: string;
  name: string;
  users: number;
  serviceModel: ServiceModel;
  deploymentModel: DeploymentModel;
  cheapestModel: string;
  cheapestTotalRs: number;
  overProvisioningWastePct: number;
  moneySavedRs: number;
  slaBreachCount: number;
  dataOnCampus: boolean;
  osControlNeeded: boolean;
  createdAt: string;
}

export interface StoredScenario extends ScenarioSummary {
  workload: WorkloadInput;
  estimate: EstimateSummary;
}

interface ScenarioRow {
  id: string;
  name: string;
  users: number;
  hourly_rps: number[];
  storage_gb: number;
  data_out_gb: number;
  os_control_needed: boolean;
  data_on_campus: boolean;
  preferred_vm_size: "small" | "medium" | "large" | null;
  service_model: ServiceModel;
  deployment_model: DeploymentModel;
  cheapest_model: string;
  cheapest_total_rs: number;
  over_provisioning_waste_pct: number;
  money_saved_rs: number;
  sla_breach_count: number;
  estimate_json: EstimateSummary;
  created_at: string | Date;
}

function toSummary(row: ScenarioRow): ScenarioSummary {
  return {
    id: row.id,
    name: row.name,
    users: Number(row.users),
    serviceModel: row.service_model,
    deploymentModel: row.deployment_model,
    cheapestModel: row.cheapest_model,
    cheapestTotalRs: Number(row.cheapest_total_rs),
    overProvisioningWastePct: Number(row.over_provisioning_waste_pct),
    moneySavedRs: Number(row.money_saved_rs),
    slaBreachCount: Number(row.sla_breach_count),
    dataOnCampus: Boolean(row.data_on_campus),
    osControlNeeded: Boolean(row.os_control_needed),
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

function toStoredScenario(row: ScenarioRow): StoredScenario {
  return {
    ...toSummary(row),
    workload: {
      name: row.name,
      users: Number(row.users),
      hourlyRps: Array.isArray(row.hourly_rps)
        ? row.hourly_rps.map(Number)
        : [],
      storageGb: Number(row.storage_gb),
      dataOutGb: Number(row.data_out_gb),
      osControlNeeded: Boolean(row.os_control_needed),
      dataOnCampus: Boolean(row.data_on_campus),
      ...(row.preferred_vm_size
        ? { preferredVmSize: row.preferred_vm_size }
        : {}),
    },
    estimate: row.estimate_json,
  };
}

/** Insert a new scenario using strictly parameterised SQL. */
export async function createScenario(
  workload: WorkloadInput,
  estimate: EstimateSummary,
): Promise<StoredScenario> {
  const sql = getSql();
  const id = generateScenarioId();
  const name = workload.name?.trim() || "Untitled Workload";

  const rows = (await sql`
    INSERT INTO scenarios (
      id,
      name,
      users,
      hourly_rps,
      storage_gb,
      data_out_gb,
      os_control_needed,
      data_on_campus,
      preferred_vm_size,
      service_model,
      deployment_model,
      cheapest_model,
      cheapest_total_rs,
      over_provisioning_waste_pct,
      money_saved_rs,
      sla_breach_count,
      estimate_json
    ) VALUES (
      ${id},
      ${name},
      ${workload.users},
      ${JSON.stringify(workload.hourlyRps)}::jsonb,
      ${workload.storageGb},
      ${workload.dataOutGb},
      ${workload.osControlNeeded},
      ${workload.dataOnCampus},
      ${workload.preferredVmSize ?? null},
      ${estimate.recommendation.serviceModel},
      ${estimate.recommendation.deploymentModel},
      ${estimate.cheapestModel.label},
      ${estimate.cheapestModel.totalRs},
      ${estimate.iaasElasticity.overProvisioningWastePct},
      ${estimate.iaasElasticity.moneySavedByScalingRs},
      ${estimate.iaasElasticity.slaBreachHours.length},
      ${JSON.stringify(estimate)}::jsonb
    )
    RETURNING *
  `) as ScenarioRow[];

  return toStoredScenario(rows[0]);
}

/** Fetch a single scenario by unguessable ID (parameterised SQL). */
export async function getScenarioById(
  id: string,
): Promise<StoredScenario | null> {
  if (!isValidScenarioId(id)) {
    return null;
  }
  const sql = getSql();
  const rows = (await sql`
    SELECT * FROM scenarios WHERE id = ${id} LIMIT 1
  `) as ScenarioRow[];

  if (!rows[0]) {
    return null;
  }
  return toStoredScenario(rows[0]);
}

/** List most recent scenario summaries for the side-by-side comparison picker. */
export async function listScenarioSummaries(
  limit = 50,
): Promise<ScenarioSummary[]> {
  const safeLimit = Math.max(1, Math.min(100, Math.floor(limit)));
  const sql = getSql();
  const rows = (await sql`
    SELECT
      id, name, users, hourly_rps, storage_gb, data_out_gb,
      os_control_needed, data_on_campus, preferred_vm_size,
      service_model, deployment_model, cheapest_model, cheapest_total_rs,
      over_provisioning_waste_pct, money_saved_rs, sla_breach_count,
      estimate_json, created_at
    FROM scenarios
    ORDER BY created_at DESC
    LIMIT ${safeLimit}
  `) as ScenarioRow[];

  return rows.map(toSummary);
}
