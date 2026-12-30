import { z } from "zod";
import { INPUT_LIMITS, VM_TIER_ORDER } from "@/config/cloudwise";
import type { WorkloadInput } from "@/types/cloudwise";

export const workloadSchema = z.object({
  name: z
    .string()
    .trim()
    .max(INPUT_LIMITS.maxScenarioNameLength, {
      message: `Scenario name cannot exceed ${INPUT_LIMITS.maxScenarioNameLength} characters.`,
    })
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  users: z
    .number()
    .finite()
    .int({ message: "Users must be a whole number." })
    .min(INPUT_LIMITS.minUsers, {
      message: `Users must be at least ${INPUT_LIMITS.minUsers}.`,
    })
    .max(INPUT_LIMITS.maxUsers, {
      message: `Users cannot exceed ${INPUT_LIMITS.maxUsers}.`,
    }),
  hourlyRps: z
    .array(
      z
        .number()
        .finite()
        .min(INPUT_LIMITS.minRps, {
          message: `Hourly RPS cannot be below ${INPUT_LIMITS.minRps}.`,
        })
        .max(INPUT_LIMITS.maxRps, {
          message: `Hourly RPS cannot exceed ${INPUT_LIMITS.maxRps}.`,
        }),
    )
    .length(INPUT_LIMITS.trafficHoursCount, {
      message: `Provide exactly ${INPUT_LIMITS.trafficHoursCount} hourly traffic values (hour 0 to 23).`,
    }),
  storageGb: z
    .number()
    .finite()
    .min(INPUT_LIMITS.minStorageGb, {
      message: `Storage cannot be negative.`,
    })
    .max(INPUT_LIMITS.maxStorageGb, {
      message: `Storage cannot exceed ${INPUT_LIMITS.maxStorageGb} GB.`,
    }),
  dataOutGb: z
    .number()
    .finite()
    .min(INPUT_LIMITS.minDataOutGb, {
      message: `Data transfer out cannot be negative.`,
    })
    .max(INPUT_LIMITS.maxDataOutGb, {
      message: `Data transfer out cannot exceed ${INPUT_LIMITS.maxDataOutGb} GB.`,
    }),
  osControlNeeded: z.boolean(),
  dataOnCampus: z.boolean(),
  preferredVmSize: z.enum(VM_TIER_ORDER as [string, ...string[]]).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email({ message: "Enter a valid email address." }).max(160),
  password: z.string().min(1, { message: "Password is required." }).max(256),
});

export type ParseWorkloadResult =
  | { ok: true; data: WorkloadInput }
  | { ok: false; error: string; fieldErrors: Record<string, string> };

/** Strictly validate a workload JSON object using Zod. */
export function parseWorkloadWithZod(raw: unknown): ParseWorkloadResult {
  const result = workloadSchema.safeParse(raw);
  if (!result.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.length > 0 ? String(issue.path[0]) : "body";
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      error: result.error.issues[0]?.message ?? "Invalid workload input.",
      fieldErrors,
    };
  }

  return {
    ok: true,
    data: {
      ...result.data,
      preferredVmSize: result.data.preferredVmSize as
        | WorkloadInput["preferredVmSize"]
        | undefined,
    },
  };
}
