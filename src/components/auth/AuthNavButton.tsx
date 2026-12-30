"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogIn, LogOut } from "lucide-react";

export function AuthNavButton() {
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((json: { authenticated?: boolean }) => {
        if (active) setAuthenticated(Boolean(json.authenticated));
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    window.location.reload();
  }

  if (authenticated) {
    return (
      <button
        type="button"
        onClick={() => void handleLogout()}
        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-surface-muted"
      >
        <LogOut className="h-3.5 w-3.5" />
        Sign Out
      </button>
    );
  }

  return (
    <Link
      href="/login"
      className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-surface-muted"
    >
      <LogIn className="h-3.5 w-3.5" />
      Sign In
    </Link>
  );
}
