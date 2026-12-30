"use client";

import { Calculator } from "lucide-react";
import { INPUT_LIMITS, VM_TIER_ORDER, IAAS_VM_TIERS, type VmSizeId } from "@/config/cloudwise";
import type { WorkloadTemplate } from "@/lib/calc/templates";
import type { WorkloadInput } from "@/types/cloudwise";
import { TemplateSelector } from "@/components/workload/TemplateSelector";
import { TrafficGrid } from "@/components/workload/TrafficGrid";
import { Card } from "@/components/ui/Card";

interface WorkloadFormProps {
  value: WorkloadInput;
  activeTemplateId: string | null;
  submitting: boolean;
  onChange: (next: WorkloadInput) => void;
  onSelectTemplate: (template: WorkloadTemplate) => void;
  onSubmit: () => void;
}

export function WorkloadForm({
  value,
  activeTemplateId,
  submitting,
  onChange,
  onSelectTemplate,
  onSubmit,
}: WorkloadFormProps) {
  function patch<K extends keyof WorkloadInput>(key: K, nextVal: WorkloadInput[K]) {
    onChange({ ...value, [key]: nextVal });
  }

  return (
    <Card>
      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <TemplateSelector
          activeTemplateId={activeTemplateId}
          onSelect={onSelectTemplate}
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
            <label
              htmlFor="workload-name"
              className="block text-sm font-medium text-foreground"
            >
              Scenario Name
            </label>
            <input
              id="workload-name"
              type="text"
              maxLength={INPUT_LIMITS.maxScenarioNameLength}
              placeholder="e.g. College ERP Portal"
              value={value.name ?? ""}
              onChange={(e) => patch("name", e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="workload-users"
              className="block text-sm font-medium text-foreground"
            >
              Active Users
            </label>
            <input
              id="workload-users"
              type="number"
              required
              min={INPUT_LIMITS.minUsers}
              max={INPUT_LIMITS.maxUsers}
              value={value.users}
              onChange={(e) => patch("users", Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="workload-vm"
              className="block text-sm font-medium text-foreground"
            >
              IaaS VM Size
            </label>
            <select
              id="workload-vm"
              value={value.preferredVmSize ?? ""}
              onChange={(e) =>
                patch(
                  "preferredVmSize",
                  (e.target.value || undefined) as VmSizeId | undefined,
                )
              }
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="">Auto-select cheapest</option>
              {VM_TIER_ORDER.map((id) => {
                const vm = IAAS_VM_TIERS[id];
                return (
                  <option key={id} value={id}>
                    {vm.name} ({vm.vcpu} vCPU, {vm.memoryGb} GB · Rs {vm.hourlyRateRs}/hr)
                  </option>
                );
              })}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="workload-storage"
              className="block text-sm font-medium text-foreground"
            >
              Storage (GB)
            </label>
            <input
              id="workload-storage"
              type="number"
              required
              min={INPUT_LIMITS.minStorageGb}
              max={INPUT_LIMITS.maxStorageGb}
              step="any"
              value={value.storageGb}
              onChange={(e) => patch("storageGb", Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="workload-data-out"
              className="block text-sm font-medium text-foreground"
            >
              Data Transfer Out (GB/month)
            </label>
            <input
              id="workload-data-out"
              type="number"
              required
              min={INPUT_LIMITS.minDataOutGb}
              max={INPUT_LIMITS.maxDataOutGb}
              step="any"
              value={value.dataOutGb}
              onChange={(e) => patch("dataOutGb", Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface-muted/40 p-3.5 transition hover:border-primary/40">
            <input
              type="checkbox"
              checked={value.osControlNeeded}
              onChange={(e) => patch("osControlNeeded", e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary"
            />
            <span>
              <span className="block text-sm font-medium text-foreground">
                OS-level control needed
              </span>
              <span className="block text-xs text-muted">
                Requires root/admin access, custom kernel modules, or VM firewalls.
              </span>
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface-muted/40 p-3.5 transition hover:border-primary/40">
            <input
              type="checkbox"
              checked={value.dataOnCampus}
              onChange={(e) => patch("dataOnCampus", e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary"
            />
            <span>
              <span className="block text-sm font-medium text-foreground">
                Data must stay on campus
              </span>
              <span className="block text-xs text-muted">
                Residency constraint — maps strictly to private or hybrid deployment.
              </span>
            </span>
          </label>
        </div>

        <TrafficGrid
          hourlyRps={value.hourlyRps}
          onChange={(next) => patch("hourlyRps", next)}
        />

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Calculator className="h-4 w-4" />
            {submitting ? "Calculating..." : "Calculate Estimate"}
          </button>
        </div>
      </form>
    </Card>
  );
}
