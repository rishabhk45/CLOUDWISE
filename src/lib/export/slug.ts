/** Produce a safe lowercase filename slug for downloaded scenario PDFs. */
export function slugifyScenarioName(name?: string): string {
  const cleaned = (name ?? "scenario")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return cleaned || "scenario";
}
