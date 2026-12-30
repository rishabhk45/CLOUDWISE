"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
      <AlertTriangle className="mx-auto h-10 w-10 text-danger" />
      <h2 className="mt-4 text-xl font-bold text-foreground">
        Something went wrong
      </h2>
      <p className="mt-2 text-sm text-muted">
        An unexpected error occurred. No internal details were exposed.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-muted"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
