import Link from "next/link";
import { notFound } from "next/navigation";
import { DatabaseConfigError } from "@/db/client";
import { getScenarioById } from "@/db/scenarios";
import { isValidScenarioId } from "@/lib/scenarios/id";
import { EstimateResultsView } from "@/components/results/EstimateResultsView";
import { CopyShareLinkButton } from "@/components/scenario/CopyShareLinkButton";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

export const dynamic = "force-dynamic";

export default async function ScenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isValidScenarioId(id)) {
    notFound();
  }

  let scenario = null;
  let dbUnavailable = false;

  try {
    scenario = await getScenarioById(id);
  } catch (error) {
    if (error instanceof DatabaseConfigError) {
      dbUnavailable = true;
    } else {
      throw error;
    }
  }

  if (dbUnavailable) {
    return (
      <div className="space-y-4">
        <ErrorBanner message="Database is not configured (set DATABASE_URL to view saved scenarios)." />
        <Link href="/" className="text-sm font-medium text-primary hover:underline">
          ← Back to Estimator
        </Link>
      </div>
    );
  }

  if (!scenario) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="text-sm font-medium text-primary hover:underline"
        >
          ← Back to Estimator
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">
            Saved {new Date(scenario.createdAt).toLocaleString("en-IN")}
          </span>
          <CopyShareLinkButton scenarioId={scenario.id} />
        </div>
      </div>

      <EstimateResultsView estimate={scenario.estimate} showSaveButton={false} />
    </div>
  );
}
