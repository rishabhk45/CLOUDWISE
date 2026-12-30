"use client";

import { WORKLOAD_TEMPLATES, type WorkloadTemplate } from "@/lib/calc/templates";
import { Building2, UtensilsCrossed } from "lucide-react";

interface TemplateSelectorProps {
  activeTemplateId: string | null;
  onSelect: (template: WorkloadTemplate) => void;
}

export function TemplateSelector({
  activeTemplateId,
  onSelect,
}: TemplateSelectorProps) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        Quick-Start Templates
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {WORKLOAD_TEMPLATES.map((template) => {
          const isActive = activeTemplateId === template.id;
          const Icon =
            template.id === "college-erp" ? Building2 : UtensilsCrossed;

          return (
            <button
              key={template.id}
              type="button"
              onClick={() => onSelect(template)}
              className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                isActive
                  ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                  : "border-border bg-surface hover:border-primary/40 hover:bg-surface-muted/50"
              }`}
            >
              <span
                className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  isActive
                    ? "bg-primary text-white"
                    : "bg-surface-muted text-primary"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="space-y-0.5">
                <span className="block text-sm font-semibold text-foreground">
                  {template.label}
                </span>
                <span className="block text-xs text-muted">
                  {template.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
