import { describe, expect, it } from "vitest";
import { DECISION_RULES, recommendArchitecture } from "@/lib/calc/recommend";

const baseCosts = {
  iaasTotalRs: 5000,
  paasTotalRs: 5500,
  saasTotalRs: 4000,
  onPremiseTotalRs: 11000,
  iaasWastePct: 10,
};

describe("recommendArchitecture", () => {
  it("recommends IaaS when OS-level control is required", () => {
    const rec = recommendArchitecture(
      {
        name: "Custom App",
        users: 50,
        hourlyRps: Array(24).fill(50),
        storageGb: 100,
        dataOutGb: 50,
        osControlNeeded: true,
        dataOnCampus: false,
      },
      baseCosts,
    );
    expect(rec.serviceModel).toBe("IaaS");
    expect(rec.deploymentModel).toBe("public");
  });

  it("always maps dataOnCampus = true to private or hybrid", () => {
    const steadyCampus = recommendArchitecture(
      {
        name: "Lab Tool",
        users: 100,
        hourlyRps: Array(24).fill(100),
        storageGb: 200,
        dataOutGb: 50,
        osControlNeeded: false,
        dataOnCampus: true,
      },
      baseCosts,
    );
    expect(steadyCampus.deploymentModel).toBe("private");

    const burstyCampus = recommendArchitecture(
      {
        name: "Exam Portal",
        users: 800,
        hourlyRps: Array(24).fill(350),
        storageGb: 200,
        dataOutGb: 50,
        osControlNeeded: false,
        dataOnCampus: true,
      },
      { ...baseCosts, iaasWastePct: 45 },
    );
    expect(burstyCampus.deploymentModel).toBe("hybrid");
  });

  it("recommends SaaS when no OS control, off-campus, and SaaS is competitive", () => {
    const rec = recommendArchitecture(
      {
        name: "Startup CRM",
        users: 20,
        hourlyRps: Array(24).fill(80),
        storageGb: 50,
        dataOutGb: 20,
        osControlNeeded: false,
        dataOnCampus: false,
      },
      baseCosts,
    );
    expect(rec.serviceModel).toBe("SaaS");
  });

  it("exposes community deployment rule for shared institutional workloads", () => {
    const rec = recommendArchitecture(
      {
        name: "University Consortium Portal",
        users: 200,
        hourlyRps: Array(24).fill(90),
        storageGb: 300,
        dataOutGb: 100,
        osControlNeeded: false,
        dataOnCampus: false,
      },
      baseCosts,
    );
    expect(rec.deploymentModel).toBe("community");
    expect(DECISION_RULES.length).toBeGreaterThanOrEqual(8);
  });
});
