import { INPUT_LIMITS, VM_TIER_ORDER, type VmSizeId } from "@/config/cloudwise";
import type { WorkloadInput } from "@/types/cloudwise";

export interface ValidationResult<T> {
  ok: true;
  data: T;
}

export interface ValidationError {
  ok: false;
  error: string;
  fieldErrors?: Record<string, string>;
}

/** Basic runtime validator for workload payloads (upgraded to Zod in Phase 4). */
export function validateWorkloadInput(
  raw: unknown,
): ValidationResult<WorkloadInput> | ValidationError {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const input = raw as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const users = Number(input.users);
  if (
    !Number.isInteger(users) ||
    users < INPUT_LIMITS.minUsers ||
    users > INPUT_LIMITS.maxUsers
  ) {
    fieldErrors.users = `Users must be an integer between ${INPUT_LIMITS.minUsers} and ${INPUT_LIMITS.maxUsers}.`;
  }

  if (
    !Array.isArray(input.hourlyRps) ||
    input.hourlyRps.length !== INPUT_LIMITS.trafficHoursCount
  ) {
    fieldErrors.hourlyRps = `Provide exactly ${INPUT_LIMITS.trafficHoursCount} hourly traffic values (hour 0 to 23).`;
  } else {
    for (let i = 0; i < input.hourlyRps.length; i++) {
      const val = Number(input.hourlyRps[i]);
      if (
        !Number.isFinite(val) ||
        val < INPUT_LIMITS.minRps ||
        val > INPUT_LIMITS.maxRps
      ) {
        fieldErrors.hourlyRps = `Hour ${i} traffic must be between ${INPUT_LIMITS.minRps} and ${INPUT_LIMITS.maxRps} req/s.`;
        break;
      }
    }
  }

  const storageGb = Number(input.storageGb);
  if (
    !Number.isFinite(storageGb) ||
    storageGb < INPUT_LIMITS.minStorageGb ||
    storageGb > INPUT_LIMITS.maxStorageGb
  ) {
    fieldErrors.storageGb = `Storage must be between ${INPUT_LIMITS.minStorageGb} and ${INPUT_LIMITS.maxStorageGb} GB.`;
  }

  const dataOutGb = Number(input.dataOutGb);
  if (
    !Number.isFinite(dataOutGb) ||
    dataOutGb < INPUT_LIMITS.minDataOutGb ||
    dataOutGb > INPUT_LIMITS.maxDataOutGb
  ) {
    fieldErrors.dataOutGb = `Data transfer out must be between ${INPUT_LIMITS.minDataOutGb} and ${INPUT_LIMITS.maxDataOutGb} GB.`;
  }

  if (typeof input.osControlNeeded !== "boolean") {
    fieldErrors.osControlNeeded = "osControlNeeded must be true or false.";
  }

  if (typeof input.dataOnCampus !== "boolean") {
    fieldErrors.dataOnCampus = "dataOnCampus must be true or false.";
  }

  let preferredVmSize: VmSizeId | undefined;
  if (input.preferredVmSize !== undefined && input.preferredVmSize !== "") {
    if (
      typeof input.preferredVmSize === "string" &&
      (VM_TIER_ORDER as readonly string[]).includes(input.preferredVmSize)
    ) {
      preferredVmSize = input.preferredVmSize as VmSizeId;
    } else {
      fieldErrors.preferredVmSize =
        "preferredVmSize must be one of: small, medium, large.";
    }
  }

  let name: string | undefined;
  if (input.name !== undefined) {
    if (typeof input.name !== "string") {
      fieldErrors.name = "Scenario name must be text.";
    } else if (input.name.trim().length > INPUT_LIMITS.maxScenarioNameLength) {
      fieldErrors.name = `Scenario name cannot exceed ${INPUT_LIMITS.maxScenarioNameLength} characters.`;
    } else {
      name = input.name.trim() || undefined;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: Object.values(fieldErrors)[0],
      fieldErrors,
    };
  }

  return {
    ok: true,
    data: {
      name,
      users,
      hourlyRps: (input.hourlyRps as unknown[]).map(Number),
      storageGb,
      dataOutGb,
      osControlNeeded: input.osControlNeeded as boolean,
      dataOnCampus: input.dataOnCampus as boolean,
      ...(preferredVmSize ? { preferredVmSize } : {}),
    },
  };
}
