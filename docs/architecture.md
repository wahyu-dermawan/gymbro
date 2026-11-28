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

## Planned App Stack — $0/Month Commercial-Safe (Sprints 2–5)
- **Frontend / PWA:** Next.js App Router + Tailwind CSS + D3 SVG visualizations (importing `src/engine/` directly—never duplicate BME math in UI components).
- **Hosting (Commercial-Safe Free Tier):** **Cloudflare Pages / Workers** (`@opennextjs/cloudflare`) — \$0/mo, explicitly permits commercial monetization, unlimited projects, auto-deploys from GitHub `main`.
- **Database (Zero 7-Day Lockouts):** **Neon Postgres** (Free Tier: 10 projects, auto-wakes in ~300 ms, never locks up after 7 days) with **Drizzle ORM** — storing user profiles, logged sets, readiness logs, waitlist emails, and serialized `EngineState`, plus offline-first `localStorage` queue.
- **Auth:** **Better Auth** (or Auth.js with Google / magic-link login) running directly inside Next.js against Neon Postgres (**\$0/mo**, zero vendor lock-in).
- **Payments (Sprint 5):** **Lemon Squeezy** or **Paddle** (Merchant of Record — \$0/mo fixed fee, takes % only on actual sales) + signed webhook handler.
- **Optional Free Cloud Credits (Post-Week 2):** Once `/calculator` is live, apply for **Microsoft for Startups Founders Hub (\$1,000)** and **AWS Activate Founders (\$1,000)** for free scaling headroom.
