# Scaling CloudWise to 800 Users (Viva Quick Reference)

| Concern | Single Fixed Instance Limit | What Happens at 800 Active Users | How CloudWise Handles It |
| --- | --- | --- | --- |
| **Compute (VM Small)** | 100 raw / **70 eff. req/s** | Queueing delays, high latency, SLA breach | Scales up via `ceil(RPS / (cap × 0.70))`; flags 1-hr lag breach hours |
| **Compute (PaaS)** | 150 raw / **105 eff. req/s** | Same bottleneck during burst spikes | Steps up 1 instance at a time; recommends hybrid Reserved + On-Demand |
| **Database Connections** | Classic Postgres hits `max_connections` | `500` errors on concurrent saves/reads | `@neondatabase/serverless` uses HTTP/pooled queries |
| **API Abuse / Floods** | Unprotected serverless invocations | Quota exhaustion on free tier | DB-backed fixed-window rate limits (`120/min` estimate, `60/min` save, `30/min` login) |
| **PDF Generation** | Headless Chromium eats RAM/time | Timeouts / OOM on free Hobby functions | Runs 100% client-side in browser with `jsPDF` |

### Rule-of-Thumb Capacity Example
Suppose 800 concurrent users each trigger ~0.4 req/s during peak login (`320 req/s`):
- **VM Small** (`70 eff.`): `ceil(320 / 70) = 5` instances
- **VM Medium** (`140 eff.`): `ceil(320 / 140) = 3` instances
- **VM Large / On-Premise** (`280 eff.`): `ceil(320 / 280) = 2` instances
- **PaaS** (`105 eff.`): `ceil(320 / 105) = 4` instances
