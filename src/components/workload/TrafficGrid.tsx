"use client";

import { INPUT_LIMITS } from "@/config/cloudwise";

interface TrafficGridProps {
  hourlyRps: number[];
  onChange: (nextHourlyRps: number[]) => void;
}

export function TrafficGrid({ hourlyRps, onChange }: TrafficGridProps) {
  const peak = Math.max(0, ...hourlyRps);
  const avg = Math.round(
    hourlyRps.reduce((sum, val) => sum + (Number.isFinite(val) ? val : 0), 0) /
      Math.max(1, hourlyRps.length),
  );

  function handleHourChange(hour: number, rawValue: string) {
    const parsed = rawValue === "" ? 0 : Number(rawValue);
    const next = [...hourlyRps];
    next[hour] = Number.isFinite(parsed) ? parsed : 0;
    onChange(next);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="text-sm font-semibold text-foreground">
            24-Hour Traffic Profile (req/s)
          </label>
          <p className="text-xs text-muted">
            Enter requests per second for each hour (00:00 – 23:00).
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted">
          <span>
            Avg: <strong className="text-foreground">{avg}</strong> req/s
          </span>
          <span>
            Peak: <strong className="text-primary">{peak}</strong> req/s
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-8">
        {hourlyRps.map((value, hour) => (
          <div
            key={hour}
            className="flex flex-col rounded-lg border border-border bg-surface-muted/40 p-2"
          >
            <label
              htmlFor={`rps-hour-${hour}`}
              className="text-[11px] font-medium text-muted"
            >
              {String(hour).padStart(2, "0")}:00
            </label>
            <input
              id={`rps-hour-${hour}`}
              type="number"
              min={INPUT_LIMITS.minRps}
              max={INPUT_LIMITS.maxRps}
              step="1"
              value={value}
              onChange={(e) => handleHourChange(hour, e.target.value)}
              className="mt-1 w-full rounded border border-border bg-surface px-2 py-1 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
