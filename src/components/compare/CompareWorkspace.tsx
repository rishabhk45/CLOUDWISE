"use client";

import { useEffect, useState } from "react";
import type { ScenarioSummary, StoredScenario } from "@/db/scenarios";
import { ComparePicker } from "@/components/compare/ComparePicker";
import { ScenarioComparisonTable } from "@/components/compare/ScenarioComparisonTable";
import { Card } from "@/components/ui/Card";
import { LoadingBanner } from "@/components/ui/LoadingBanner";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

interface CompareWorkspaceProps {
  initialScenarios: ScenarioSummary[];
  initialError?: string | null;
}

export function CompareWorkspace({
  initialScenarios,
  initialError = null,
}: CompareWorkspaceProps) {
  const [leftId, setLeftId] = useState(initialScenarios[0]?.id ?? "");
  const [rightId, setRightId] = useState(initialScenarios[1]?.id ?? "");
  const [left, setLeft] = useState<StoredScenario | null>(null);
  const [right, setRight] = useState<StoredScenario | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  useEffect(() => {
    let active = true;
    async function loadPair() {
      if (!leftId || !rightId) {
        setLeft(null);
        setRight(null);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const [resA, resB] = await Promise.all([
          fetch(`/api/scenarios/${leftId}`),
          fetch(`/api/scenarios/${rightId}`),
        ]);
        if (!resA.ok || !resB.ok) {
          if (active) setError("Could not load one or both selected scenarios.");
          return;
        }
        const [jsonA, jsonB] = (await Promise.all([
          resA.json(),
          resB.json(),
        ])) as [{ scenario: StoredScenario }, { scenario: StoredScenario }];
        if (active) {
          setLeft(jsonA.scenario);
          setRight(jsonB.scenario);
        }
      } catch {
        if (active) setError("Network error while loading scenario details.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadPair();
    return () => {
      active = false;
    };
  }, [leftId, rightId]);

  return (
    <div className="space-y-6">
      <Card>
        {initialScenarios.length < 2 ? (
          <p className="text-sm text-muted">
            Save at least <strong>two scenarios</strong> from the Estimator to compare them side by side.
          </p>
        ) : (
          <ComparePicker
            scenarios={initialScenarios}
            leftId={leftId}
            rightId={rightId}
            onChangeLeft={setLeftId}
            onChangeRight={setRightId}
          />
        )}
      </Card>

      {loading && <LoadingBanner message="Loading saved scenarios..." />}
      {error && <ErrorBanner message={error} />}
      {left && right && <ScenarioComparisonTable left={left} right={right} />}
    </div>
  );
}
