import { describe, expect, it } from "vitest";
import { estimateWorkload } from "@/lib/calc/estimate";
import { WORKLOAD_TEMPLATES } from "@/lib/calc/templates";

describe("estimateWorkload", () => {
  it("returns all 5 cost models with separate compute, storage, and transfer", () => {
    const erp = WORKLOAD_TEMPLATES.find((t) => t.id === "college-erp")!;
    const result = estimateWorkload(erp.workload);

    expect(result.breakdowns).toHaveLength(5);
    const expectedStorage = 500 * 2;
    const expectedTransfer = 300 * 5;

    for (const row of result.breakdowns) {
      expect(row.storageRs).toBe(expectedStorage);
      expect(row.transferRs).toBe(expectedTransfer);
      expect(row.totalRs).toBeCloseTo(
        row.computeRs + row.storageRs + row.transferRs,
        2,
      );
    }

    // College ERP has dataOnCampus = true -> must recommend private or hybrid
    expect(["private", "hybrid"]).toContain(
      result.recommendation.deploymentModel,
    );
    expect(result.recommendation.reasons.length).toBeGreaterThanOrEqual(2);
  });

  it("handles Food Delivery template on public cloud cleanly", () => {
    const food = WORKLOAD_TEMPLATES.find((t) => t.id === "food-delivery")!;
    const result = estimateWorkload(food.workload);

    expect(result.recommendation.deploymentModel).toBe("public");
    expect(result.cheapestModel.totalRs).toBeGreaterThan(0);
    expect(result.iaasElasticity.overProvisioningWastePct).toBeGreaterThan(0);
  });
});
