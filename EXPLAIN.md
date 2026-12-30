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
