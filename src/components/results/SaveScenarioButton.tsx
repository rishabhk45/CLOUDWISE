"use client";

import { useState } from "react";
import Link from "next/link";
import { BookmarkPlus, Check, ExternalLink, LogIn } from "lucide-react";
import type { WorkloadInput } from "@/types/cloudwise";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

interface SaveScenarioButtonProps {
  workload: WorkloadInput;
}

export function SaveScenarioButton({ workload }: SaveScenarioButtonProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setNeedsLogin(false);
    setSavedUrl(null);
    try {
      const response = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workload),
      });
      const json = (await response.json()) as {
        url?: string;
        error?: string;
      };
      if (response.status === 401) {
        setNeedsLogin(true);
        setError(json.error || "Sign in required to save scenarios.");
        return;
      }
      if (!response.ok || !json.url) {
        setError(json.error || "Unable to save scenario right now.");
        return;
      }
      setSavedUrl(json.url);
    } catch {
      setError("Network error while saving scenario. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl border border-primary bg-surface px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <BookmarkPlus className="h-4 w-4" />
          {saving ? "Saving..." : "Save & Get Shareable Link"}
        </button>

        {savedUrl && (
          <Link
            href={savedUrl}
            className="inline-flex items-center gap-1.5 rounded-xl bg-success/10 px-3.5 py-2 text-sm font-medium text-success transition hover:bg-success/15"
          >
            <Check className="h-4 w-4" />
            Saved! Open {savedUrl}
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}

        {needsLogin && (
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-sm font-medium text-white transition hover:bg-primary-hover"
          >
            <LogIn className="h-4 w-4" />
            Sign In
          </Link>
        )}
      </div>

      {error && <ErrorBanner message={error} />}
    </div>
  );
}
