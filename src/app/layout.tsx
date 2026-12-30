import type { Metadata } from "next";
import Link from "next/link";
import { APP_CONFIG } from "@/config/cloudwise";
import { AuthNavButton } from "@/components/auth/AuthNavButton";
import "./globals.css";

export const metadata: Metadata = {
  title: `${APP_CONFIG.name} — ${APP_CONFIG.tagline}`,
  description:
    "Compare IaaS, Reserved IaaS, PaaS, SaaS, and On-Premise cloud costs with 24-hour elasticity simulation and deployment recommendations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-semibold tracking-tight text-primary"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
                CW
              </span>
              <span>{APP_CONFIG.name}</span>
            </Link>
            <nav
              aria-label="Primary"
              className="flex flex-wrap items-center gap-3 text-sm font-medium text-muted sm:gap-4"
            >
              <Link href="/" className="transition hover:text-primary">
                Estimator
              </Link>
              <Link
                href="/how-we-decide"
                className="transition hover:text-primary"
              >
                How We Decide
              </Link>
              <Link href="/compare" className="transition hover:text-primary">
                Compare
              </Link>
              <Link href="/health" className="transition hover:text-primary">
                Health
              </Link>
              <AuthNavButton />
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>

        <footer className="border-t border-border bg-surface py-6 text-xs text-muted">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 sm:flex-row sm:items-center sm:px-6">
            <p>
              {APP_CONFIG.name} · Cloud Hackathon Problem{" "}
              {APP_CONFIG.problemNumber} · ABES Cloud fictional rate card (Rs)
            </p>
            <p>Free-tier stack: Next.js · Vercel Hobby · Neon Postgres</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
