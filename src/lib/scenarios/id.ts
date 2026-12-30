import { randomBytes } from "node:crypto";

/**
 * Generate an unguessable 128-bit URL-safe scenario identifier (22 chars base64url).
 * Uses Node's CSPRNG so shared scenario URLs cannot be enumerated sequentially.
 */
export function generateScenarioId(): string {
  return randomBytes(16).toString("base64url");
}

const SCENARIO_ID_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

/** Check whether a candidate scenario ID has safe URL-token format. */
export function isValidScenarioId(id: string): boolean {
  return SCENARIO_ID_PATTERN.test(id);
}
