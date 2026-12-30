import { DECISION_RULES } from "@/lib/calc/recommend";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export function DecisionRulesTable() {
  return (
    <Card className="overflow-hidden p-0 sm:p-0">
      <div className="border-b border-border px-5 py-4 sm:px-6">
        <h2 className="text-base font-semibold text-foreground">
          Complete Decision Rulebook
        </h2>
        <p className="text-xs text-muted">
          Every rule executed deterministically inside{" "}
          <code className="font-mono text-xs">src/lib/calc/recommend.ts</code>.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Condition</th>
              <th className="px-4 py-3 font-medium">Outcome</th>
              <th className="px-5 py-3 font-medium">Rationale</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {DECISION_RULES.map((rule) => (
              <tr key={rule.id} className="hover:bg-surface-muted/40">
                <td className="px-5 py-3 font-mono text-xs font-semibold text-primary">
                  {rule.id}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    tone={
                      rule.category === "Service Model"
                        ? "primary"
                        : rule.category === "Deployment Model"
                          ? "accent"
                          : "warning"
                    }
                  >
                    {rule.category}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-foreground">{rule.condition}</td>
                <td className="px-4 py-3 font-semibold text-foreground">
                  {rule.outcome}
                </td>
                <td className="px-5 py-3 text-xs text-muted">{rule.rationale}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
