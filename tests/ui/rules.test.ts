import { describe, expect, it } from "vitest";
import { DECISION_RULES } from "@/lib/calc/recommend";

describe("DECISION_RULES transparency table", () => {
  it("covers Service Model, Deployment Model, and Elasticity rules", () => {
    const categories = new Set(DECISION_RULES.map((r) => r.category));
    expect(categories.has("Service Model")).toBe(true);
    expect(categories.has("Deployment Model")).toBe(true);
    expect(categories.has("Elasticity")).toBe(true);
  });
});
