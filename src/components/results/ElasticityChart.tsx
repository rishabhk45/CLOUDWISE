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
import type { ElasticitySummary } from "@/types/cloudwise";
import { Card } from "@/components/ui/Card";

interface ElasticityChartProps {
  simulation: ElasticitySummary;
  title?: string;
}

export function ElasticityChart({
  simulation,
  title = "24-Hour Elasticity vs Fixed-Peak Provisioning",
}: ElasticityChartProps) {
  const data = simulation.rows.map((row) => ({
    hour: `${String(row.hour).padStart(2, "0")}:00`,
    needed: row.neededInstances,
    running: row.runningInstances,
    fixedPeak: simulation.peakInstances,
    rps: row.rps,
    slaBreach: row.slaBreach,
  }));

  return (
    <Card className="space-y-3">
      <div>
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="text-xs text-muted">
          Compares instances needed each hour, instances actually running (with 1-hour scale-up delay), and fixed-peak provisioning ({simulation.peakInstances} instances all day).
        </p>
      </div>

      <div className="h-72 w-full sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="hour"
              tick={{ fontSize: 11, fill: "#475569" }}
              interval={2}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "#475569" }}
              label={{
                value: "Instances",
                angle: -90,
                position: "insideLeft",
                style: { fontSize: 11, fill: "#475569" },
              }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: "0.75rem",
                borderColor: "#e2e8f0",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Line
              type="stepAfter"
              dataKey="needed"
              name="Needed Instances"
              stroke="#0f4c81"
              strokeWidth={2.5}
              dot={{ r: 2 }}
            />
            <Line
              type="stepAfter"
              dataKey="running"
              name="Running (1h delay)"
              stroke="#0d9488"
              strokeWidth={2}
              strokeDasharray="4 2"
              dot={{ r: 2 }}
            />
            <Line
              type="monotone"
              dataKey="fixedPeak"
              name="Fixed Peak"
              stroke="#dc2626"
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
