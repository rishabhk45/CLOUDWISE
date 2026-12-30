import {
  IAAS_VM_TIERS,
  RATE_CARD,
  SYSTEM_PARAMETERS,
  VM_TIER_ORDER,
} from "@/config/cloudwise";
import { DecisionRulesTable } from "@/components/rules/DecisionRulesTable";
import { Card } from "@/components/ui/Card";

export const metadata = {
  title: "How We Decide — CloudWise",
  description:
    "Every system parameter, ABES Cloud rate card tier, and recommendation rule used by CloudWise.",
};

export default function HowWeDecidePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          How We Decide
        </h1>
        <p className="max-w-3xl text-sm text-muted">
          CloudWise uses transparent, deterministic rules backed by a single
          configuration file (
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs">
            src/config/cloudwise.ts
          </code>
          ). No hidden magic or black-box scoring.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4 sm:p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Target Utilisation
          </p>
          <p className="mt-1 text-2xl font-bold text-primary">
            {Math.round(SYSTEM_PARAMETERS.targetUtilisation * 100)}%
          </p>
          <p className="mt-1 text-xs text-muted">
            Instances needed = ceil(RPS / (capacity × 0.70)), min{" "}
            {SYSTEM_PARAMETERS.minInstances}
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Scale-Up Delay
          </p>
          <p className="mt-1 text-2xl font-bold text-primary">
            {SYSTEM_PARAMETERS.scaleUpDelayHours} hour
          </p>
          <p className="mt-1 text-xs text-muted">
            A newly launched instance serves traffic starting in the next hour.
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Billing Month
          </p>
          <p className="mt-1 text-2xl font-bold text-primary">
            {SYSTEM_PARAMETERS.daysPerMonth} days ({SYSTEM_PARAMETERS.hoursPerMonth} hrs)
          </p>
          <p className="mt-1 text-xs text-muted">
            24-hour traffic profile repeats identically across 30 days.
          </p>
        </Card>
      </section>

      <DecisionRulesTable />

      <Card className="overflow-hidden p-0 sm:p-0">
        <div className="border-b border-border px-5 py-4 sm:px-6">
          <h2 className="text-base font-semibold text-foreground">
            ABES Cloud Rate Card (Fictional, Rs)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Resource</th>
                <th className="px-4 py-3 font-medium">Capacity</th>
                <th className="px-5 py-3 font-medium">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {VM_TIER_ORDER.map((id) => {
                const vm = IAAS_VM_TIERS[id];
                return (
                  <tr key={id}>
                    <td className="px-5 py-3 font-medium text-foreground">
                      {vm.name} ({vm.vcpu} vCPU, {vm.memoryGb} GB)
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {vm.capacityRps} req/s ({vm.capacityRps * SYSTEM_PARAMETERS.targetUtilisation} eff.)
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-foreground">
                      Rs {vm.hourlyRateRs}/hour (Reserved: 40% off, 720 hrs)
                    </td>
                  </tr>
                );
              })}
              <tr>
                <td className="px-5 py-3 font-medium text-foreground">
                  {RATE_CARD.paas.name}
                </td>
                <td className="px-4 py-3 text-muted">
                  {RATE_CARD.paas.capacityRps} req/s (step {RATE_CARD.paas.scaleStep})
                </td>
                <td className="px-5 py-3 font-mono text-xs text-foreground">
                  Rs {RATE_CARD.paas.hourlyRateRs}/hour
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium text-foreground">
                  {RATE_CARD.saas.name}
                </td>
                <td className="px-4 py-3 text-muted">Unlimited</td>
                <td className="px-5 py-3 font-mono text-xs text-foreground">
                  Rs {RATE_CARD.saas.monthlyRatePerUserRs}/user/month
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium text-foreground">
                  {RATE_CARD.onPremise.name} (= VM Large)
                </td>
                <td className="px-4 py-3 text-muted">
                  {RATE_CARD.onPremise.capacityRps} req/s
                </td>
                <td className="px-5 py-3 font-mono text-xs text-foreground">
                  Rs {RATE_CARD.onPremise.upfrontCostRs} over{" "}
                  {RATE_CARD.onPremise.amortizationMonths} mo + Rs{" "}
                  {RATE_CARD.onPremise.monthlyOperatingCostRs}/mo
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium text-foreground">Storage</td>
                <td className="px-4 py-3 text-muted">Per GB-month</td>
                <td className="px-5 py-3 font-mono text-xs text-foreground">
                  Rs {RATE_CARD.storage.ratePerGbMonthRs}/GB-month
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium text-foreground">
                  Data Transfer Out
                </td>
                <td className="px-4 py-3 text-muted">Per GB</td>
                <td className="px-5 py-3 font-mono text-xs text-foreground">
                  Rs {RATE_CARD.dataTransferOut.ratePerGbRs}/GB
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
