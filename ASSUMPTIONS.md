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
