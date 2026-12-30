# CloudWise — File-by-File Explanation (Hinglish, for Viva)

Ye guide har important file ka simple Hinglish explanation deti hai taaki viva mein aasani se explain kar sako.

## Phase 1: Setup & Configuration
- **`.gitignore`**: Git ko batata hai ki `node_modules`, `.next`, aur `.env*` secrets repo mein push nahi karne hain. Sirf `.env.example` allowed hai.
- **`.editorconfig`**: Team aur editor mein consistent spacing (2 spaces), UTF-8, aur LF line endings maintain karta hai.
- **`package.json`**: Project ke dependencies (Next.js, React, TypeScript, Tailwind, ESLint, Vitest) aur scripts (`dev`, `build`, `lint`, `typecheck`, `test`) define karta hai.
- **`tsconfig.json`**: TypeScript ko strict mode mein chalata hai aur `@/*` path alias `src/*` par map karta hai.
- **`next.config.ts`**: Next.js runtime config (strict mode on, `X-Powered-By` header off for cleaner security).
- **`postcss.config.mjs`**: Tailwind CSS v4 ko CSS processing ke saath hook karta hai.
- **`eslint.config.mjs`**: Code quality aur TypeScript/Next.js best practices check karne ke rules.
- **`vitest.config.ts`**: Vitest test runner ka config jo `tests/**/*.test.ts` ko `@/` alias ke saath chalata hai.
- **`.env.example`**: Required environment variables ka safe template — koi real secret nahi hota, sirf placeholder names.
- **`src/config/cloudwise.ts`**: **Single source of truth** — saare system parameters (70% utilisation, 1 min instance, 1 hr scale-up delay) aur ABES Cloud rate card (IaaS, Reserved, PaaS, SaaS, On-Premise, Storage, Transfer) yahi ek file mein hain.
- **`src/types/cloudwise.ts`**: Pure project ke shared TypeScript interfaces (`WorkloadInput`, `CostBreakdown`, `HourlySimulationRow`, `ElasticitySummary`, `Recommendation`).
- **`src/app/globals.css`**: Global CSS aur Tailwind v4 color/theme design tokens.
- **`src/app/layout.tsx`**: App ka root shell — metadata, sticky navbar (`Estimator`, `How We Decide`, `Compare`, `Health`), main area aur footer.
- **`src/app/page.tsx`**: Home page ka initial shell jo Phase 1 mein core parameters aur navigation links dikhata hai (Phase 3 mein interactive workload form yahan aayega).
- **`src/app/health/route.ts`**: `GET /health` API route jo `{ roll_no, problem: 2, commit }` JSON return karta hai (`ROLL_NO` aur `VERCEL_GIT_COMMIT_SHA` env vars se).
- **`tests/config.test.ts`**: Config file ke saare constants ko PDF rate card se verify karne wala unit test.
- **`tests/health.test.ts`**: `/health` API ke response shape, fallback behaviour, HTTP 200 aur `no-store` header ko test karta hai.

*(Agle phases ki files yahan append hoti rahengi.)*

## Phase 2: Pure Calculation Engine (`src/lib/calc/`)
- **`format.ts`**: Rounding (`roundTo`), Indian Rupee formatting (`formatRs`), aur percentage formatting (`formatPct`).
- **`sizing.ts`**: Core formula implement karta hai — `effectiveCap = capacity * 0.70` aur `instancesNeeded = max(1, ceil(rps / effectiveCap))`.
- **`ancillary.ts`**: Storage (`Rs 2/GB-month`) aur outbound data transfer (`Rs 5/GB`) alag se calculate karta hai.
- **`metrics.ts`**: Fixed-peak compute cost, dynamic scaling se saved money, aur over-provisioning waste % ke pure helpers.
- **`elasticity.ts`**: 24-hour simulation engine with **1-hour scale-up delay**, instant scale-down, har SLA breach hour aur unserved RPS ka record.
- **`iaas.ts`**: On-demand IaaS (Small/Medium/Large) ka monthly compute + storage + transfer cost.
- **`reserved.ts`**: Reserved IaaS — 40% discount on all 720 hours, peak-sized so zero SLA breach.
- **`vm-selector.ts`**: Small, Medium, Large teeno tiers compare karke cheapest VM size pick karta hai.
- **`paas.ts`**: PaaS monthly cost (`Rs 6/hr`, `150 req/s`, 1 instance at a time scaling).
- **`saas.ts`**: SaaS cost (`Rs 150/user/month`, unlimited capacity) with separate storage/transfer lines.
- **`on-premise.ts`**: On-premise server (`Rs 240,000 / 36 months` CapEx + `Rs 3,000/month` OpEx per 400 req/s server).
- **`estimate.ts`**: Saare 5 models, elasticity summary, tier breakdowns aur recommendation ek unified object mein return karta hai.
- **`recommend.ts`**: Rule-based advisor — OS control se `IaaS`, data on campus se sirf `private` ya `hybrid`, aur `DECISION_RULES` list jo "How We Decide" page par dikhti hai.
- **`templates.ts`**: Ready-made 24-hour traffic presets: **College ERP** aur **Food Delivery**.
- **`index.ts`**: Clean barrel export taaki baaki app ek jagah se imports kar sake.
- **`tests/calc/*.test.ts`**: Har formula ke hand-worked examples wale Vitest unit tests (viva mein dikhane ke liye best!).

## Phase 3: Must-Have Features (UI, DB & APIs)
- **`src/db/schema.sql`**: Neon Postgres schema — `scenarios` table (with CHECK constraints + JSONB) aur `rate_limits` table.
- **`src/db/client.ts`**: Neon serverless SQL client helper (`getSql()`), secret URL kabhi log nahi karta.
- **`src/db/scenarios.ts`**: Parameterised SQL repository (`createScenario`, `getScenarioById`, `listScenarioSummaries`).
- **`src/lib/scenarios/id.ts`**: CSPRNG se 128-bit unguessable shareable scenario IDs generate aur validate karta hai.
- **`src/lib/validation/basic-workload.ts`**: Input validation helper (Phase 4 mein Zod se upgrade hoga).
- **`src/app/api/estimate/route.ts`**: Public `POST /api/estimate` endpoint — workload JSON in, full breakdown JSON out.
- **`src/app/api/scenarios/route.ts`**: `GET` scenario summaries aur `POST` save to Neon (Phase 4 mein auth-protected).
- **`src/app/api/scenarios/[id]/route.ts`**: Public `GET` single scenario by ID.
- **`src/components/ui/*`**: Reusable `Card`, `Badge`, `LoadingBanner`, `ErrorBanner`.
- **`src/components/workload/*`**: `TemplateSelector` (College ERP / Food Delivery), `TrafficGrid` (24-hr editable inputs), aur `WorkloadForm`.
- **`src/components/results/*`**: `CostSummaryCards`, `RecommendationCard`, `CostComparisonTable`, `ElasticityChart` (Recharts), `SlaBreachList`, `SaveScenarioButton`, aur `EstimateResultsView`.
- **`src/components/estimator/EstimatorWorkspace.tsx`**: Client wrapper jo form submit ko `/api/estimate` se connect karta hai.
- **`src/components/compare/*`**: Do saved scenarios ka side-by-side comparison picker & table.
- **`src/components/rules/DecisionRulesTable.tsx`**: `/how-we-decide` par har rule clearly dikhata hai.
- **`src/components/scenario/CopyShareLinkButton.tsx`**: `/scenario/{id}` share link copy button.
- **`src/app/page.tsx`, `how-we-decide/page.tsx`, `scenario/[id]/page.tsx`, `compare/page.tsx`, `error.tsx`, `not-found.tsx`**: Saare core Next.js App Router pages.

## Phase 4: Security Hardening
- **`src/lib/validation/zod-schemas.ts`**: Strict Zod validation — exact 24 traffic values, safe integer/float bounds, max name length, valid VM enum.
- **`src/lib/security/body-limit.ts`**: Request body size cap (`16 KB` / `2 KB`), oversized payload par HTTP `413`.
- **`src/lib/security/origin.ts`**: CSRF protection — browser ke state-changing requests par `Origin` verification.
- **`src/lib/security/errors.ts`**: Safe JSON errors bina stack trace ya secret leak ke.
- **`src/lib/auth/password.ts`**: Node `scrypt` salted password hashing + constant-time `timingSafeEqual`.
- **`src/lib/auth/session.ts`**: HMAC-SHA256 signed `HttpOnly`, `Secure` (prod), `SameSite=Lax` cookie sessions.
- **`src/db/rate-limits.ts`**: Neon Postgres backed fixed-window rate limiter (`sql` tagged template, parameterised).
- **`src/app/api/auth/{login,logout,session}/route.ts`**: Evaluator login, logout, aur session check endpoints.
- **`src/components/auth/LoginForm.tsx` & `AuthNavButton.tsx` & `src/app/login/page.tsx`**: Clean Sign In / Sign Out UI.
- **`next.config.ts`**: CSP, HSTS, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`.
- **`scripts/hash-password.mjs`**: Evaluator password hash banane ka local CLI helper.
- **`scripts/secret-scan.mjs`**: Tracked files mein leaked tokens/passwords/DB URLs scan karne ka automated script.
- **`tests/security/*.test.ts`**: Bad input, body limit, Origin check, password/session tampering, auth boundary, aur SQL static safety tests.

## Phase 5: Bonus Features
- **`src/lib/calc/breakeven.ts`**: Month 1 se 48 tak On-Premise cumulative CapEx+OpEx vs cloud monthly cost compare karke exact break-even month nikalta hai.
- **`src/lib/calc/hybrid-mix.ts`**: Small/Medium/Large aur `0..peak` reserved counts check karke automatically cheapest Reserved + On-Demand mix find karta hai.
- **`src/lib/export/scenario-pdf.ts`**: Browser-side `jsPDF` generator jo complete scenario report `.pdf` file ke form mein download karta hai.
- **`src/components/bonus/BreakevenChart.tsx`, `HybridMixCard.tsx`, `ExportPdfButton.tsx`**: Bonus visualizations aur PDF export button jo `EstimateResultsView` mein integrated hain.

## Phase 6: Documentation & Deliverables
- **`README.md`**: Exact 8-section order required by the Cloud Hackathon PDF (Overview with ≤15-word summary, Parameters, Architecture, Proof of Zero Cost, Scaling to 800 Users, Setup & API, Links, Declaration).
- **`docs/architecture.png`**: Visual architecture diagram showing Browser → Vercel Hobby → Neon Postgres free-tier flow.
- **`docs/demo-video-script.md`**: 2–3 minute viva/demo recording script with timestamps.
- **`docs/deploy-and-verify.md`**: Step-by-step free-tier deployment guide for Neon Postgres + Vercel Hobby.
- **`ASSUMPTIONS.md`**: Complete numbered log of all 24 assumptions.
- **`EXPLAIN.md`**: Simple Hinglish explanation of every file for viva preparation.
