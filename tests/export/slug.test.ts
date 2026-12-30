import { describe, expect, it } from "vitest";
import { slugifyScenarioName } from "@/lib/export/slug";

describe("slugifyScenarioName", () => {
  it("normalizes names and removes unsafe filename characters", () => {
    expect(slugifyScenarioName("College ERP Portal!")).toBe("college-erp-portal");
    expect(slugifyScenarioName("../../etc/passwd")).toBe("etc-passwd");
    expect(slugifyScenarioName("")).toBe("scenario");
    expect(slugifyScenarioName(undefined)).toBe("scenario");
  });
});
