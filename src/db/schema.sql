-- CloudWise Neon Postgres Schema
-- Free-tier compatible, parameterised queries only.

CREATE TABLE IF NOT EXISTS scenarios (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  users INTEGER NOT NULL CHECK (users >= 1 AND users <= 1000000),
  hourly_rps JSONB NOT NULL,
  storage_gb DOUBLE PRECISION NOT NULL CHECK (storage_gb >= 0),
  data_out_gb DOUBLE PRECISION NOT NULL CHECK (data_out_gb >= 0),
  os_control_needed BOOLEAN NOT NULL DEFAULT FALSE,
  data_on_campus BOOLEAN NOT NULL DEFAULT FALSE,
  preferred_vm_size TEXT,
  service_model TEXT NOT NULL,
  deployment_model TEXT NOT NULL,
  cheapest_model TEXT NOT NULL,
  cheapest_total_rs DOUBLE PRECISION NOT NULL,
  over_provisioning_waste_pct DOUBLE PRECISION NOT NULL,
  money_saved_rs DOUBLE PRECISION NOT NULL,
  sla_breach_count INTEGER NOT NULL,
  estimate_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scenarios_created_at
  ON scenarios (created_at DESC);

-- Database-backed fixed-window rate limiting (Phase 4)
CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_window_start
  ON rate_limits (window_start);
