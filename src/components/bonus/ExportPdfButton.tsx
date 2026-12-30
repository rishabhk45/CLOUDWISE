"use client";

import { Download } from "lucide-react";
import type { EstimateSummary } from "@/lib/calc/estimate";
import { downloadScenarioPdf } from "@/lib/export/scenario-pdf";

interface ExportPdfButtonProps {
  estimate: EstimateSummary;
}

export function ExportPdfButton({ estimate }: ExportPdfButtonProps) {
  return (
    <button
      type="button"
      onClick={() => downloadScenarioPdf(estimate)}
      className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition hover:bg-surface-muted"
    >
      <Download className="h-4 w-4" />
      Export PDF
    </button>
  );
}
