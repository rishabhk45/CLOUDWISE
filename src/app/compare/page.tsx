import { isDatabaseConfigured } from "@/db/client";
import { listScenarioSummaries, type ScenarioSummary } from "@/db/scenarios";
import { CompareWorkspace } from "@/components/compare/CompareWorkspace";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Compare Scenarios — CloudWise",
  description: "Side-by-side comparison of any two saved CloudWise scenarios.",
};

export default async function ComparePage() {
  let scenarios: ScenarioSummary[] = [];
  let errorMessage: string | null = null;

  if (!isDatabaseConfigured()) {
    errorMessage =
      "DATABASE_URL is not configured yet. Connect Neon Postgres to save and compare scenarios.";
  } else {
    try {
      scenarios = await listScenarioSummaries(50);
    } catch {
      errorMessage = "Could not load saved scenarios from the database.";
    }
  }

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Compare Saved Scenarios
        </h1>
        <p className="text-sm text-muted">
          Pick any two saved workloads from Neon Postgres to inspect inputs,
          recommendations, waste %, savings, and monthly costs side by side.
        </p>
      </section>

      <CompareWorkspace
        initialScenarios={scenarios}
        initialError={errorMessage}
      />
    </div>
  );
}
