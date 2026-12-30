# CloudWise

## 1. Project Overview
- **Project Name**: CloudWise
- **Student Name**: Rishabh Kansal
- **Roll Number**: `<REPLACE_WITH_YOUR_ROLL_NO>` *(set `ROLL_NO` in Vercel env)*
- **Problem Chosen**: Cloud Hackathon — Problem 2
- **Summary**: Compares cloud costs, simulates 24-hour elasticity, and recommends optimal service and deployment models.

## 2. System Parameters
All system parameters and the fictional ABES Cloud rate card (Rs) are maintained in **one single configuration file**: [`src/config/cloudwise.ts`](src/config/cloudwise.ts).

| Parameter | Value | Config Key |
| --- | --- | --- |
| Target utilisation per instance | `70%` (`0.70`) | `SYSTEM_PARAMETERS.targetUtilisation` |
| Minimum instances per hour | `1` | `SYSTEM_PARAMETERS.minInstances` |
| Scale-up delay | `1 hour` | `SYSTEM_PARAMETERS.scaleUpDelayHours` |
| Billing month length | `30 days` (`720 hours`) | `SYSTEM_PARAMETERS.daysPerMonth` / `hoursPerMonth` |
| Instances needed formula | `max(1, ceil(rps / (capacity × 0.70)))` | `src/lib/calc/sizing.ts` |

## 3. Technical Architecture
![CloudWise Architecture](docs/architecture.png)

```mermaid
flowchart LR
  U["User Browser<br/>Next.js UI, Recharts, jsPDF"] -->|"HTTPS + HttpOnly Cookie"| V["Vercel Hobby (PaaS / Serverless)<br/>App Router SSR + API Routes"]
  V -->|"Pure Functions"| E["Calculation & Security Engine<br/>src/lib/calc, Zod, scrypt, Origin"]
  V -->|"Parameterised SQL (TLS)"| N["Neon Postgres (DBaaS Free Tier)<br/>scenarios & rate_limits tables"]
```

| Layer | Where It Runs | Service Model | Why Chosen |
| --- | --- | --- | --- |
| **Frontend (UI & Charts)** | Vercel Hobby (Global Edge/CDN + SSR) | PaaS / Serverless | Zero ops, instant GitHub auto-deploys, HTTPS, free hobby tier |
| **Backend (API & Auth)** | Vercel Hobby (Serverless Functions) | FaaS / PaaS | Scales automatically per request, no idle server billing, native Next.js Route Handlers |
| **Database** | Neon Postgres | DBaaS (Serverless Postgres) | True Postgres over HTTP/TLS, scale-to-zero free tier, parameterised SQL |
| **PDF Export** | User Browser (`jsPDF`) | Client-side | Zero server memory usage or headless Chromium cost |

## 4. Proof of Zero Cost
Every service used in CloudWise runs strictly on a **free plan with no credit card and no paid tier**:
- **Vercel Hobby Plan**: Free tier (no card required) — hosts Next.js frontend, SSR, and API routes.
- **Neon Postgres Free Plan**: Free tier (no card required) — serverless Postgres database with generous storage/compute for hackathon demos.
- **GitHub Free**: Free public repository hosting and commit history (`rishabhk45/CLOUDWISE`).
- **Open-Source Libraries Only**: Next.js, React, TypeScript, Tailwind CSS, Zod, Recharts, Lucide, jsPDF, Vitest — all MIT/Apache free licenses.
- **Confirmation**: No credit card added, no paid APIs, no paid add-ons.

## 5. Scaling to 800 Users
- **What Fails First**: With a fixed single instance (e.g., 1 × VM Small = 100 req/s raw / **70 req/s effective** at 70% utilisation, or 1 × PaaS = 150 req/s raw / **105 req/s effective**), a sharp surge from 800 concurrent users quickly pushes requests past effective capacity, causing queueing delays, timeouts, and SLA breaches. At the database tier, unpooled TCP connections would exhaust connection limits first on traditional Postgres.
- **How Elasticity & Architecture Handle It**:
  1. **Elastic Compute Scaling**: CloudWise models `max(1, ceil(RPS / (capacity × 0.70)))`, spinning up additional instances as traffic rises. Because scale-up has a **1-hour delay**, CloudWise explicitly flags every transient shortfall hour as an SLA breach and recommends Reserved+On-Demand hybrid capacity or pre-warming for predictable peaks.
  2. **Serverless DB Connections**: `@neondatabase/serverless` uses HTTP/pooled connections, avoiding classic per-container TCP exhaustion on Neon free tier.
  3. **DB-Backed Rate Limiting**: Generous fixed-window limits (`120 req/min` estimate, `60 req/min` save, `30 req/min` login) protect endpoints during sudden bursts without locking out evaluators.

## 6. Setup and API
### Local Run
```bash
git clone https://github.com/rishabhk45/CLOUDWISE.git
cd CLOUDWISE
npm install
cp .env.example .env.local   # fill in your values locally; never commit .env.local
npm run lint
npm run typecheck
npm test
npm run build
npm run dev
```

Generate a hashed evaluator password (never commit plaintext):
```bash
node scripts/hash-password.mjs "YourStrongTestPassword"
```

Run `src/db/schema.sql` once in your Neon SQL Editor to create `scenarios` and `rate_limits`.

### Environment Variable Names
See [`.env.example`](.env.example):
- `ROLL_NO` — student roll number returned by `GET /health`
- `VERCEL_GIT_COMMIT_SHA` — set automatically by Vercel (`"local"` fallback locally)
- `DATABASE_URL` — Neon Postgres connection string (`sslmode=require`)
- `EVALUATOR_EMAIL` — evaluator test login email (required only for saving scenarios)
- `EVALUATOR_PASSWORD_HASH` — `scrypt` salted hash (`<salt>:<hash>`)
- `SESSION_SECRET` — random 32+ byte secret for HMAC-signed session cookies
- `APP_ORIGIN` — canonical deployed URL for browser Origin checks

### API Endpoints
| Method & Path | Auth | Purpose |
| --- | --- | --- |
| `GET /health` | Public | Returns `{ "roll_no": "...", "problem": 2, "commit": "..." }` |
| `POST /api/estimate` | Public | Accepts workload JSON (24 hourly RPS values), returns full cost breakdown, elasticity simulation, and recommendation JSON |
| `GET /api/scenarios` | Public | Lists recent saved scenario summaries for `/compare` |
| `POST /api/scenarios` | Login cookie | Validates workload with Zod, saves to Neon Postgres with unguessable ID, returns `/scenario/{id}` |
| `GET /api/scenarios/{id}` | Public | Fetches a single saved scenario by unguessable ID |
| `POST /api/auth/login` | Public | Authenticates evaluator env account and sets `HttpOnly`, `Secure`, `SameSite=Lax` cookie |
| `POST /api/auth/logout` | Public | Clears session cookie |
| `GET /api/auth/session` | Public | Returns `{ authenticated, email }` |

## 7. Important Links
- **Live Demo**: `<ADD_YOUR_VERCEL_URL_AFTER_DEPLOY>`
- **Health Endpoint**: `<ADD_YOUR_VERCEL_URL_AFTER_DEPLOY>/health`
- **GitHub Repo**: https://github.com/rishabhk45/CLOUDWISE
- **Demo Video**: `<ADD_YOUR_DEMO_VIDEO_LINK>`

## 8. Declaration
This project (**CloudWise**, Cloud Hackathon Problem 2) was built and verified under my GitHub account (`rishabhk45`). All assumptions are transparently logged in [`ASSUMPTIONS.md`](ASSUMPTIONS.md), and every file is explained in simple Hinglish for viva preparation in [`EXPLAIN.md`](EXPLAIN.md).

**AI Tools Used**: Google Antigravity (code scaffolding, calculation tests, security hardening, and documentation drafting) — all formulas, test cases, security checks, and deployment configuration were reviewed, verified with automated tests/builds, and committed sequentially.
