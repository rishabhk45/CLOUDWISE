import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const REQUIRED_HEADINGS = [
  "## 1. Project Overview",
  "## 2. System Parameters",
  "## 3. Technical Architecture",
  "## 4. Proof of Zero Cost",
  "## 5. Scaling to 800 Users",
  "## 6. Setup and API",
  "## 7. Important Links",
  "## 8. Declaration",
];

describe("README.md specification compliance", () => {
  const readme = readFileSync("README.md", "utf8");

  it("contains all 8 required sections in the exact specified order", () => {
    let lastIndex = -1;
    for (const heading of REQUIRED_HEADINGS) {
      const idx = readme.indexOf(heading);
      expect(idx, `Missing heading: ${heading}`).toBeGreaterThan(lastIndex);
      lastIndex = idx;
    }
  });

  it("keeps the Section 1 summary to 15 words or fewer", () => {
    const match = readme.match(/\*\*Summary\*\*:\s*(.+)/);
    expect(match).not.toBeNull();
    const words = match![1].trim().split(/\s+/);
    expect(words.length).toBeLessThanOrEqual(15);
  });
});
