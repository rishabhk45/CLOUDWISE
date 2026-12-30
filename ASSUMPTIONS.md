# CloudWise — Assumptions Log

This file records every explicit assumption made where the CloudWise specification leaves room for interpretation. All constants live in `src/config/cloudwise.ts`.

## Phase 1: Setup & Parameters
1. **Currency & Rounding**: All monetary values are in fictional Indian Rupees (`Rs`), rounded to 2 decimal places for display while retaining full floating-point precision in intermediate calculations.
2. **Billing Month**: 1 month = 30 days = 720 hours (`24 × 30`). The 24-hour traffic profile repeats identically for all 30 days of the month.
3. **Health Endpoint Fallbacks**: `GET /health` reads `ROLL_NO` and `VERCEL_GIT_COMMIT_SHA` from `process.env`. When unset (local dev or CI), they fall back to `"UNSET"` and `"local"` respectively so the endpoint never throws or leaks internal state.
4. **Database & Deployment Plan**: Only free-tier services are used — Next.js App Router on Vercel Hobby and Neon Postgres free tier (no card, no paid plans).
5. **On-Premise Amortization**: One-time server cost of `Rs 240,000` is amortized linearly over `36` months (`240000 / 36 = Rs 6,666.67` per month) plus `Rs 3,000` per month operating cost per server.
6. **Reserved IaaS Discount**: Applied strictly to compute hours (40% off hourly rate, charged for all 720 hours). Storage (`Rs 2/GB-month`) and data transfer out (`Rs 5/GB`) are billed identically across cloud models.

*(More calculation, recommendation, security, and bonus assumptions will be appended in Phases 2–5.)*

## Phase 2: Calculations & Elasticity Simulation
7. **Initial Warm Instances at Hour 0**: The 24-hour simulation starts with `initialInstances = minInstances (1)`. If hour 0 needs more than 1 instance, hour 0 records an SLA breach and newly launched instances serve traffic starting at hour 1.
8. **Scale-Down Behaviour**: Only scale-up delay (1 hour) is specified in the PDF. When demand falls below ready instances, CloudWise scales down immediately to `neededInstances` (never below 1).
9. **SLA Breach Definition**: Any hour `h` where `runningInstances < neededInstances` (equivalently `rps > runningInstances * capacityRps * 0.70`). Unserved RPS is `max(0, rps - runningInstances * capacityRps * 0.70)`.
10. **Over-Provisioning Waste %**: Defined as `((fixedPeakInstanceHours - totalNeededInstanceHours) / fixedPeakInstanceHours) * 100`, measuring how much capacity fixed-peak provisioning wastes compared to true demand.
11. **VM Tier Auto-Selection**: When the user does not force a VM size, CloudWise evaluates Small, Medium, and Large and picks the lowest total monthly cost for On-Demand IaaS and separately for Reserved IaaS.
12. **Reserved IaaS Sizing**: Reserved instances are sized to peak demand (`calculatePeakInstances`) for all 720 hours with a 40% discount so there are zero SLA breaches.
13. **On-Premise Ancillary Costs**: Storage (`Rs 2/GB-month`) and outbound data transfer (`Rs 5/GB`) are included identically on On-Premise so all 5 options remain apples-to-apples comparable.
14. **Recommendation Thresholds**:
    - `OS control = true` → always `IaaS`.
    - `dataOnCampus = true` → strictly `private` (peak ≤ 280 req/s and waste < 35%) or `hybrid` (bursty/high-peak).
    - `SaaS` chosen when off-campus, no OS control, and total cost is within 15% of both PaaS and IaaS.
    - `community` chosen when off-campus, ≥ 50 users, and workload name indicates shared institutional use (`college`, `campus`, `university`, `consortium`, `community`).

## Phase 3: Must-Have UI, Database & APIs
15. **Unguessable Scenario IDs**: Generated with `crypto.randomBytes(16).toString("base64url")` (128-bit CSPRNG token) instead of auto-increment integers so shared `/scenario/{id}` links cannot be guessed.
16. **Graceful Database Degradation**: When `DATABASE_URL` is absent (for example before Neon is attached), `POST /api/estimate` and the interactive Estimator continue to work completely, while scenario saving/loading returns clear HTTP 503 messages instead of crashing.
17. **Side-by-Side Comparison Limit**: `/compare` fetches the 50 most recent scenarios from Neon Postgres for quick dropdown selection.

## Phase 4: Security Hardening
18. **Generous Rate Limits**: Database-backed fixed-window limits in Neon Postgres (`rate_limits` table) — `120 req/min` for `POST /api/estimate`, `60 req/min` for `POST /api/scenarios`, and `30 req/min` for `POST /api/auth/login` — generous for automated evaluators while preventing flooding.
19. **Password Hashing**: Evaluator password is never stored in code or env in plaintext. It uses Node's built-in `crypto.scryptSync` with a 16-byte random salt (`salt:hash`) and constant-time `timingSafeEqual` verification.
20. **Origin Checks**: Browser state-changing requests (`Origin` header present) must match the request host, `x-forwarded-host`, or `APP_ORIGIN`. Non-browser API callers (e.g. evaluator `curl` tests against `POST /api/estimate` with no `Origin`) remain usable.
21. **Request Size Limit**: All JSON endpoints enforce a strict byte limit (`16,384` bytes for workload APIs, `2,048` bytes for login) returning HTTP `413`.

## Phase 5: Bonus Analytics & Export
22. **Break-Even Horizon**: Cumulative cash flow chart runs for 48 months (4 years), assuming constant monthly workload and zero hardware refresh cost inside that window.
23. **Hybrid Reserved + On-Demand Search**: Evaluates every integer reserved count from `0` to `peakInstances` on Small, Medium, and Large VMs using the simulated 24-hour running instance curve.
24. **Client-Side PDF Export**: Uses `jsPDF` directly in the browser so PDF downloads work cleanly on Vercel Hobby free tier with zero server memory overhead.
