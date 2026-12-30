import Link from "next/link";
import { APP_CONFIG, RATE_CARD, SYSTEM_PARAMETERS } from "@/config/cloudwise";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-primary">
            Problem {APP_CONFIG.problemNumber} · ABES Cloud Rate Card
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {APP_CONFIG.name}: {APP_CONFIG.tagline}
          </h1>
          <p className="text-base text-muted">
            Model 24-hour traffic patterns, simulate auto-scaling with a{" "}
            {SYSTEM_PARAMETERS.scaleUpDelayHours}-hour delay at{" "}
            {Math.round(SYSTEM_PARAMETERS.targetUtilisation * 100)}% target
            utilisation, and compare monthly costs across On-Demand IaaS,
            Reserved IaaS, PaaS, SaaS, and On-Premise.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/how-we-decide"
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition hover:bg-surface-muted"
            >
              How We Decide
            </Link>
            <Link
              href="/health"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover"
            >
              Check /health
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Target Utilisation
          </p>
          <p className="mt-1 text-2xl font-bold text-primary">
            {Math.round(SYSTEM_PARAMETERS.targetUtilisation * 100)}%
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Scale-Up Delay
          </p>
          <p className="mt-1 text-2xl font-bold text-primary">
            {SYSTEM_PARAMETERS.scaleUpDelayHours} hour
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Billing Month
          </p>
          <p className="mt-1 text-2xl font-bold text-primary">
            {SYSTEM_PARAMETERS.hoursPerMonth} hrs
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Reserved Discount
          </p>
          <p className="mt-1 text-2xl font-bold text-accent">
            {Math.round(RATE_CARD.reservedIaas.discountRate * 100)}% off
          </p>
        </div>
      </section>
    </div>
  );
}
