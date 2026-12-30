import { APP_CONFIG, SYSTEM_PARAMETERS } from "@/config/cloudwise";
import { estimateWorkload, WORKLOAD_TEMPLATES } from "@/lib/calc";
import { EstimatorWorkspace } from "@/components/estimator/EstimatorWorkspace";

export default function HomePage() {
  const initialEstimate = estimateWorkload(WORKLOAD_TEMPLATES[0].workload);

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <span className="inline-flex items-center rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-primary">
          Problem {APP_CONFIG.problemNumber} · ABES Cloud Fictional Rate Card
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Cloud Cost &amp; Elasticity Estimator
        </h1>
        <p className="max-w-3xl text-sm text-muted">
          Compare On-Demand IaaS, Reserved IaaS, PaaS, SaaS, and On-Premise
          monthly costs using {Math.round(SYSTEM_PARAMETERS.targetUtilisation * 100)}%
          target utilisation, {SYSTEM_PARAMETERS.scaleUpDelayHours}-hour scale-up
          delay, and minimum {SYSTEM_PARAMETERS.minInstances} running instance.
        </p>
      </section>

      <EstimatorWorkspace initialEstimate={initialEstimate} />
    </div>
  );
}
