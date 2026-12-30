# CloudWise — 2–3 Minute Demo Video Script

Target length: **2 minutes 40 seconds**

## 0:00 – 0:25 | Intro & Health Check
- Show your face or screen with the **GitHub repo** (`rishabhk45/CLOUDWISE`) and **live Vercel URL**.
- Say: *"Hi, I'm Rishabh Kansal. This is CloudWise for Cloud Hackathon Problem 2. It compares cloud costs across IaaS, Reserved IaaS, PaaS, SaaS, and On-Premise, simulates 24-hour elasticity with a 1-hour scale-up delay, and recommends a service and deployment model."*
- Open `/health` and point out `roll_no`, `problem: 2`, and the live `commit` SHA from Vercel.

## 0:25 – 1:10 | Estimator & Workload Templates
- Navigate to `/` (Estimator).
- Click **College ERP** template — point out `dataOnCampus = true`, 24-hour traffic values, and how the recommendation immediately picks **private** or **hybrid** with reasons built from the inputs.
- Switch to **Food Delivery** template — show the sharp lunch and dinner spikes, **cost comparison table** (compute, storage, transfer shown separately), **elasticity chart** comparing needed vs running vs fixed-peak instances, and **SLA breach hours** caused by the 1-hour scale-up delay.

## 1:10 – 1:45 | Bonus Analytics & PDF Export
- Scroll down to **Optimal Reserved + On-Demand Mix** card — explain how it automatically finds the cheapest combination across Small, Medium, and Large VMs.
- Show the **48-month On-Premise Break-Even chart** and mention the exact break-even month.
- Click **Export PDF** and briefly open the downloaded PDF report.

## 1:45 – 2:10 | Auth, Save, Share Link & Compare
- Click **Sign In**, log in with the evaluator test account (set via env vars — never show passwords in video!).
- Save the scenario, click the generated unguessable `/scenario/{id}` shareable link, and open `/compare` to compare **College ERP** vs **Food Delivery** side by side.

## 2:10 – 2:35 | Transparency, Security & Wrap-Up
- Open `/how-we-decide` and show that every rule and ABES Cloud rate card value comes from one config file (`src/config/cloudwise.ts`).
- Briefly mention security: Zod validation, 16 KB body limit, parameterised Neon SQL, DB rate limiting, CSP/HSTS/nosniff/frame headers, Origin check, `HttpOnly`/`Secure`/`SameSite` cookie, and `0` secrets committed.
- Confirm: *"100% free tier — Vercel Hobby + Neon Postgres, no card used. Thank you!"*
