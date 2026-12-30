import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("parameterised SQL check", () => {
  it("uses Neon tagged template queries without sql.unsafe or raw concatenation", () => {
    const files = ["src/db/scenarios.ts", "src/db/rate-limits.ts"];
    for (const file of files) {
      const content = readFileSync(file, "utf8");
      expect(content).not.toMatch(/sql\.unsafe/);
      expect(content).not.toMatch(/SELECT\s+.*\+\s+/i);
      expect(content).not.toMatch(/INSERT\s+.*\+\s+/i);
      expect(content).toContain("sql`");
    }
  });
});
