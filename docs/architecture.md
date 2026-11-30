# GymBro — Technical Architecture (`Code` Thread)

> **Shared Source of Truth.** Owned by the **GymBro — Code** thread. Primary skills: `ponytail*`, `vercel-react-best-practices`, `d3-viz` (+ Superpowers / Modern Web Guidance plugins).

## Current Codebase Status
- **Verified BME Engine (`src/engine/`):** Zero-dependency TypeScript ESM (runs natively on Node v24+; verified via `npm test` and 6-scenario simulator via `npm run sim`). Supports **`full_gym`**, **`dumbbells_only`**, and **`bodyweight_home`** (zero-machine) workouts via biomechanical body-mass load fractions ($\beta \cdot m_{\text{body}} + m_{\text{added}}$) and leverage progression.
  - `pillar0_goals_consistency.ts` — **Core Product Layer:** Body-Goal weekly muscle-set budgets, anthropometry- & equipment-adjusted Movement-to-Goal Impact scoring & swap suggestions, rolling weekly goal progress bars, and automatic 20-min Minimum-Effective-Dose Rescue Mode (gym or home).
  - `pillar1_autoregulation.ts` — Calibrated RIR/RPE, effective-load e1RM (weighted or bodyweight), velocity-loss mapping, Bayesian AMRAP/VBT bias updates, and plate OR rep/tempo/leverage next-set prescriptions.
  - `pillar2_tendon.ts` — 5-site dual-timescale Muscle–Tendon Imbalance EMAs ($\tau_m = 24\text{ d}$ vs. $\tau_t = 84\text{ d}$, $>70\%\text{ 1RM}$ & $\approx 3\text{ s}$ strain gate) + EWMA ACWR.
  - `pillar3_anthropometry.ts` — 2D sagittal rigid-body squat & deadlift lever surrogate.
  - `pillar4_readiness.ts` — Acute sleep loss ($\le 6\text{ h}$), hours-awake PM decay, AM/PM buffering, secondary morning $\ln\text{RMSSD}$ ($\ge 3\text{ min}$ gate).
  - `notepad_parser.ts` & `index.ts` — Natural shorthand parser + coupled `GymBroEngine` orchestrator.
- **Live Step 2.4 Web App & API (`src/web/`, `src/api/`, `public/`, `vite.config.ts`, `wrangler.jsonc`):**
  - **Frontend PWA (`src/web/`):** Vite + React 19 + TypeScript + Tailwind CSS v4 serving `/blueprint` (with `/` and `/calculator` redirecting cleanly to `/blueprint`), importing `src/engine/` directly via `src/web/blueprintLogic.ts` (zero duplicated BME math). Uses MIT `react-body-highlighter` in `src/web/components/MuscleMap.tsx` (zero hand-coded anatomical `<path>` blobs), pure SVG + `<canvas>` `1080×1350` PNG poster export in `src/web/exportPosterPng.ts`, and PWA assets (`public/manifest.webmanifest`, `public/sw.js`, `public/icon.svg`).
  - **Edge API & Static Worker (`src/api/` + `wrangler.jsonc`):** Hono + Zod (`src/api/app.ts`, `src/api/worker.ts`) handling `/api/health`, `POST /api/waitlist`, `PATCH /api/waitlist/tracker`, and 301/302 redirects (`/calculator` -> `/blueprint`), wired for Cloudflare Workers Static Assets (`dist/client`) and verified via `src/tests/blueprint_api.test.ts`.

## Planned App Stack — \$0/Month Durable & Commercial-Safe (Sprints 2–5)
- **Architectural Principle (Zero Fragility, Zero Vendor Lock-In):** Decouple the pure domain core (`src/engine/`), static frontend (`Vite + React`), and Web-Standard API (`Hono`). No proprietary meta-framework adapters (no `@opennextjs/cloudflare`), no RSC/hydration surprises, and a clean TypeScript + React path to **React Native / Expo** when V2 native mobile sensors launch.
- **Frontend / PWA:** **Vite + React + TypeScript + Tailwind CSS** (importing `src/engine/` directly—never duplicate BME math in UI components). Compiles to static HTML/JS/CSS with an offline-first `localStorage` queue so lifters never lose sets in zero-signal basement gyms.
- **Backend API:** **Hono** (Web Standards `Request`/`Response` + **Zod** strict input validation) handling `/api/waitlist`, auth, sync, and signed payment webhooks (plus lightweight OpenGraph meta-tag injection for `/blueprint` social previews). Runs natively on Cloudflare Workers today and moves to Node.js / Docker / AWS with zero rewrites.
- **Verified Commercial-Safe Open-Source Anatomy & Visuals (Hard Rule: NEVER hand-code anatomical human `<path>` blobs in SVG):**
  - **Muscle Load Heatmap (`body-highlighter`, MIT — or `MuscleMapJS`, MIT):** Real, artist-drawn front & back human muscle anatomy SVG driven directly by `evaluateMovementImpact()` weights (used in `/blueprint`, Shareable Card, and `/app` weekly body-goal progress).
  - **Squat Posture & Engineering View (`d3-scale` + `d3-shape`, ISC):** Clean minimalist geometric torso-angle dial / pure architectural joint-segment lever diagram driven by `getSquatPose()` (no deformed hand-coded limb blobs).
  - **Exercise Visuals (`yuhonas/free-exercise-db`, The Unlicense / Public Domain):** Approved for exercise preview thumbnails on Top-3 swap cards and `/app`.
  - **Optional V1.1 3D Upgrade (`AssiamahS/opengym3d`, MIT/CC0 + Three.js):** Approved if we add an interactive 3D articulated squat viewer post-Gate 2. *(Strictly avoid copyleft/NC traps: `wger` AGPL-3.0, `mannequin.js` GPL-3.0, `gelenkpuppe` CC BY-NC.)*
- **Hosting (Commercial-Safe Free Tier):** **Cloudflare Workers (with Static Assets)** — \$0/mo, zero adapter friction, tiny Worker bundle well under the 3 MiB free limit, explicitly permits commercial monetization, auto-deploys from GitHub `main`.
- **Database (Zero 7-Day Lockouts):** **Neon Postgres** (Free Tier: 10 projects, auto-wakes in ~300 ms, never locks up after 7 days) with **Drizzle ORM** — storing user profiles, logged sets, readiness logs, waitlist emails, and serialized `EngineState`, plus offline-first `localStorage` queue.
- **Auth:** **Better Auth** (Google / magic-link login) running natively inside **Hono** against Neon Postgres (**\$0/mo**, zero vendor lock-in).
- **Payments (Sprint 5):** **Lemon Squeezy** or **Paddle** (Merchant of Record — \$0/mo fixed fee, takes % only on actual sales) + cryptographically verified Hono webhook handler.
- **Optional Free Cloud Credits (Post-Week 2):** Once `/blueprint` is live, apply for **Microsoft for Startups Founders Hub (\$1,000)** and **AWS Activate Founders (\$1,000)** for free scaling headroom.
