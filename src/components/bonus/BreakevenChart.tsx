"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BreakevenAnalysis } from "@/lib/calc/breakeven";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface BreakevenChartProps {
  analysis: BreakevenAnalysis;
}

export function BreakevenChart({ analysis }: BreakevenChartProps) {
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            On-Premise Break-Even Analysis (48 Months)
          </h3>
          <p className="text-xs text-muted">
            Cumulative cash outflow: upfront server CapEx (Rs 2,40,000/server) + monthly OpEx vs cloud billing.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone={analysis.breakEvenMonthVsOnDemand ? "accent" : "neutral"}>
            vs On-Demand:{" "}
            {analysis.breakEvenMonthVsOnDemand
              ? `Month ${analysis.breakEvenMonthVsOnDemand}`
              : "> 48 mo"}
          </Badge>
          <Badge tone={analysis.breakEvenMonthVsReserved ? "primary" : "neutral"}>
            vs Reserved:{" "}
            {analysis.breakEvenMonthVsReserved
              ? `Month ${analysis.breakEvenMonthVsReserved}`
              : "> 48 mo"}
          </Badge>
        </div>
      </div>

      <div className="h-72 w-full sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={analysis.points}
            margin={{ top: 10, right: 20, left: 10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: "#475569" }}
              tickFormatter={(v: number) => `M${v}`}
              interval={5}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#475569" }}
              tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
            />
            <Tooltip
              formatter={(value: unknown) =>
                `Rs ${Math.round(Number(value)).toLocaleString("en-IN")}`
              }
              labelFormatter={(m: unknown) => `Month ${String(m)}`}
              contentStyle={{
                borderRadius: "0.75rem",
                borderColor: "#e2e8f0",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Line
              type="monotone"
              dataKey="onPremiseCumulativeRs"
              name="On-Premise Cumulative"
              stroke="#0f172a"
              strokeWidth={2.5}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="onDemandIaasCumulativeRs"
              name="On-Demand IaaS"
              stroke="#0f4c81"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="reservedIaasCumulativeRs"
              name="Reserved IaaS"
              stroke="#0d9488"
              strokeWidth={2}
              strokeDasharray="4 2"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="paasCumulativeRs"
              name="PaaS Cumulative"
              stroke="#d97706"
              strokeWidth={2}
              strokeDasharray="6 3"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
