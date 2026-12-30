import { describe, expect, it } from "vitest";
import { formatPct, formatRs, roundTo } from "@/lib/calc/format";

describe("format helpers", () => {
  it("rounds numbers cleanly to 2 decimal places", () => {
    expect(roundTo(6666.666666)).toBe(6666.67);
    expect(roundTo(1.005)).toBe(1.01);
    expect(roundTo(42.1234, 1)).toBe(42.1);
  });

  it("formats currency values using Indian grouping and Rs label", () => {
    expect(formatRs(1000)).toBe("Rs 1,000");
    expect(formatRs(240000)).toBe("Rs 2,40,000");
    expect(formatRs(6666.666)).toBe("Rs 6,666.67");
  });

  it("formats percentages cleanly", () => {
    expect(formatPct(42.56)).toBe("42.6%");
    expect(formatPct(0)).toBe("0%");
    expect(formatPct(33.333, 2)).toBe("33.33%");
  });
});
