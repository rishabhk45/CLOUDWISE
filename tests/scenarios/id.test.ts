import { describe, expect, it } from "vitest";
import { generateScenarioId, isValidScenarioId } from "@/lib/scenarios/id";

describe("scenario ID generator", () => {
  it("generates unique unguessable URL-safe tokens", () => {
    const ids = new Set(Array.from({ length: 50 }, () => generateScenarioId()));
    expect(ids.size).toBe(50);
    for (const id of ids) {
      expect(id.length).toBeGreaterThanOrEqual(22);
      expect(isValidScenarioId(id)).toBe(true);
    }
  });

  it("rejects path traversal, short IDs, and SQL metacharacters", () => {
    expect(isValidScenarioId("1")).toBe(false);
    expect(isValidScenarioId("../../etc/passwd")).toBe(false);
    expect(isValidScenarioId("abc' OR 1=1 --")).toBe(false);
  });
});
