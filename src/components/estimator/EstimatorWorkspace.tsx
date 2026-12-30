"use client";

import { useState } from "react";
import { WORKLOAD_TEMPLATES, type WorkloadTemplate } from "@/lib/calc/templates";
import type { EstimateSummary } from "@/lib/calc/estimate";
import type { WorkloadInput } from "@/types/cloudwise";
import { WorkloadForm } from "@/components/workload/WorkloadForm";
import { EstimateResultsView } from "@/components/results/EstimateResultsView";
import { LoadingBanner } from "@/components/ui/LoadingBanner";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

interface EstimatorWorkspaceProps {
  initialEstimate: EstimateSummary;
}

export function EstimatorWorkspace({ initialEstimate }: EstimatorWorkspaceProps) {
  const defaultTemplate = WORKLOAD_TEMPLATES[0];
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(
    defaultTemplate.id,
  );
  const [workload, setWorkload] = useState<WorkloadInput>({
    ...defaultTemplate.workload,
    hourlyRps: [...defaultTemplate.workload.hourlyRps],
  });
  const [estimate, setEstimate] = useState<EstimateSummary>(initialEstimate);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSelectTemplate(template: WorkloadTemplate) {
    setActiveTemplateId(template.id);
    const next: WorkloadInput = {
      ...template.workload,
      hourlyRps: [...template.workload.hourlyRps],
    };
    setWorkload(next);
    void runEstimate(next);
  }

  function handleFormChange(next: WorkloadInput) {
    setActiveTemplateId(null);
    setWorkload(next);
  }

  async function runEstimate(payload: WorkloadInput) {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await response.json()) as EstimateSummary & { error?: string };
      if (!response.ok) {
        setError(json.error || "Could not calculate estimate. Check your inputs.");
        return;
      }
      setEstimate(json);
    } catch {
      setError("Network error while contacting /api/estimate.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <WorkloadForm
        value={workload}
        activeTemplateId={activeTemplateId}
        submitting={loading}
        onChange={handleFormChange}
        onSelectTemplate={handleSelectTemplate}
        onSubmit={() => void runEstimate(workload)}
      />

      {loading && <LoadingBanner />}
      {error && <ErrorBanner message={error} />}

      <EstimateResultsView estimate={estimate} />
    </div>
  );
}
