"use client";

import type { ScenarioSummary } from "@/db/scenarios";
import { formatRs } from "@/lib/calc/format";

interface ComparePickerProps {
  scenarios: ScenarioSummary[];
  leftId: string;
  rightId: string;
  onChangeLeft: (id: string) => void;
  onChangeRight: (id: string) => void;
}

export function ComparePicker({
  scenarios,
  leftId,
  rightId,
  onChangeLeft,
  onChangeRight,
}: ComparePickerProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <label
          htmlFor="compare-left"
          className="block text-sm font-medium text-foreground"
        >
          Scenario A
        </label>
        <select
          id="compare-left"
          value={leftId}
          onChange={(e) => onChangeLeft(e.target.value)}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
        >
          <option value="">Select Scenario A</option>
          {scenarios.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.serviceModel}/{s.deploymentModel} · {formatRs(s.cheapestTotalRs)})
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="compare-right"
          className="block text-sm font-medium text-foreground"
        >
          Scenario B
        </label>
        <select
          id="compare-right"
          value={rightId}
          onChange={(e) => onChangeRight(e.target.value)}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
        >
          <option value="">Select Scenario B</option>
          {scenarios.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.serviceModel}/{s.deploymentModel} · {formatRs(s.cheapestTotalRs)})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
