# Free-Tier Deployment Guide (Vercel Hobby + Neon Postgres)

No credit card or paid plan is required at any step.

## 1. Set Up Neon Postgres (Free Plan)
1. Sign in to [Neon](https://neon.tech) and create a **Free** project.
2. Copy the **pooled** Postgres connection string (`postgresql://...?sslmode=require`).
3. Open **SQL Editor** in Neon and run the contents of [`src/db/schema.sql`](../src/db/schema.sql) once to create `scenarios` and `rate_limits`.

## 2. Generate Evaluator Password Hash Locally
Run in your terminal (do NOT commit the password or output):
```bash
node scripts/hash-password.mjs "ChooseAStrongPasswordHere"
```
Generate a random `SESSION_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 3. Deploy on Vercel Hobby (Free Plan)
1. Go to [Vercel](https://vercel.com), sign in with GitHub (`rishabhk45`), and click **Add New → Project**.
2. Import **`rishabhk45/CLOUDWISE`** (branch: `main`, framework preset: **Next.js**).
3. Under **Environment Variables**, add:
   - `ROLL_NO` = your actual college roll number
   - `DATABASE_URL` = your Neon Postgres connection string
   - `EVALUATOR_EMAIL` = e.g. `evaluator@cloudwise.example`
   - `EVALUATOR_PASSWORD_HASH` = output from `scripts/hash-password.mjs`
   - `SESSION_SECRET` = random 64-char hex string
   - `APP_ORIGIN` = your deployed Vercel URL (e.g. `https://cloudwise-xxx.vercel.app`) — add after first deploy and redeploy once
4. Click **Deploy** (zero credit card needed on Hobby).

## 4. Verify Live Site
- Visit `https://<your-app>.vercel.app/health` and confirm JSON shows your `roll_no`, `problem: 2`, and live `commit`.
- Test `/`, `/how-we-decide`, `/compare`, `/login`, saving a scenario, opening `/scenario/{id}`, and exporting PDF.
- Test `POST /api/estimate` with valid JSON (`200`) and invalid JSON (`400`).
- Test `POST /api/scenarios` without login cookie (`401`).
- Check response headers contain `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy`.
