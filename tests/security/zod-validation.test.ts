import { describe, expect, it } from "vitest";
import { parseWorkloadWithZod } from "@/lib/validation/zod-schemas";
import { WORKLOAD_TEMPLATES } from "@/lib/calc/templates";

const valid = WORKLOAD_TEMPLATES[0].workload;

describe("Zod workload validation", () => {
  it("accepts valid workload payloads", () => {
    const res = parseWorkloadWithZod(valid);
    expect(res.ok).toBe(true);
  });

  it("rejects traffic arrays with fewer or more than 24 values", () => {
    expect(parseWorkloadWithZod({ ...valid, hourlyRps: Array(23).fill(10) }).ok).toBe(false);
    expect(parseWorkloadWithZod({ ...valid, hourlyRps: Array(25).fill(10) }).ok).toBe(false);
  });

  it("rejects negative numbers, fractional users, and extreme values", () => {
    expect(parseWorkloadWithZod({ ...valid, users: 0 }).ok).toBe(false);
    expect(parseWorkloadWithZod({ ...valid, users: 12.5 }).ok).toBe(false);
    expect(parseWorkloadWithZod({ ...valid, users: 9_999_999 }).ok).toBe(false);
    expect(parseWorkloadWithZod({ ...valid, storageGb: -1 }).ok).toBe(false);
    expect(parseWorkloadWithZod({ ...valid, dataOutGb: -5 }).ok).toBe(false);
    expect(parseWorkloadWithZod({ ...valid, hourlyRps: Array(24).fill(-2) }).ok).toBe(false);
    expect(parseWorkloadWithZod({ ...valid, hourlyRps: Array(24).fill(500_000) }).ok).toBe(false);
  });

  it("rejects invalid VM sizes, non-booleans, and oversized names", () => {
    expect(parseWorkloadWithZod({ ...valid, preferredVmSize: "xl" }).ok).toBe(false);
    expect(parseWorkloadWithZod({ ...valid, dataOnCampus: "yes" }).ok).toBe(false);
    expect(parseWorkloadWithZod({ ...valid, name: "a".repeat(200) }).ok).toBe(false);
  });
});
