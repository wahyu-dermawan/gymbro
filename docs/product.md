# GymBro — Product Spec & Decisions (`Product` Thread)

> **Shared Source of Truth.** Owned by the **GymBro — Product** thread. Read alongside `docs/EXECUTION_PLAYBOOK.md` and `.agents/product-marketing.md`.

## North Star: Never Lose the Main Function
GymBro is **not** just a biomechanics dashboard—and it works **anywhere** (`Full Gym`, `Dumbbells Only`, or `Zero-Equipment Home Bodyweight`). The **main user-facing product promise** is:
1. **Achieve Your Specific Body Goal** (`v_taper_aesthetics`, `balanced_hypertrophy`, `body_recomp`, `glute_lower_focus`, `athletic_strength`) with clear weekly effective-set targets per muscle group—whether lifting barbells or doing push-ups/split squats at home.
2. **Know Exactly How Each Movement Impacts THAT Goal for YOUR Body & Equipment** — using Pillar 3 bone-lever mechanics and `equipment` filtering (`full_gym | dumbbells_only | bodyweight_home`) to score exercise alignment and recommend swaps the user can *actually perform* with what they own.
3. **Stay Consistent Without Burnout or Guilt** — visible weekly body-goal progress bars + automatic **20-Minute Rescue Mode** (minimum effective dose—including zero-equipment home sessions on travel/busy days so streaks never break) + silent tendon protection (including unilateral 3 s isometric holds for home users).

**How the 4 BME Pillars Serve the Main Function (Silently Under the Hood):**
- **Pillar 0 (`pillar0_goals_consistency.ts`):** User-facing North Star (Body Goals, Movement-to-Goal Impact Score, Weekly Progress Bars, 20-Min Rescue Mode).
- **Pillar 1 (Calibrated RIR/VL):** Ensures every logged set actually stimulates the target body goal without junk volume.
- **Pillar 2 (Tendon Imbalance):** Protects consistency over 12+ weeks by catching silent tendon lag early.
- **Pillar 3 (Anthropometry):** Personalizes *which* movements actually build the user's desired muscles given their bone structure.
- **Pillar 4 (Sleep/AM-PM/HRV):** Triggers Rescue Mode automatically on depleted days so users stay consistent instead of quitting.

## One-Liner
- *"Build the body you want with a 5-second workout notepad—personalized to your gear and build, backed silently by exercise science."*

## Iceberg Rule (Goal-First Surface, Silent BME Engine)
- **Never lead with textbook BME jargon or tape-measure inputs.** Everyday users start in 15 seconds with 3 taps: **Body Goal + Equipment + 1-tap Squat Feel** (`anthropometryFromFeel()`).
- Exact proportions, RIR bias calibration, and 5-site tendon load ratios run **silently under the hood** (with an optional *"Joint Care & Science Details"* toggle for hardcore lifters and coaches).

## Non-Medical / SaMD Compliance Guardrail
- Position strictly as **general wellness, biomechanical load estimation, and training optimization software**.
- Never claim medical diagnosis, treatment, or guaranteed injury prevention.

## Pricing Locked

> **Pricing Model:** Freemium + 14-day Reverse Trial (no credit card required) with feature-based Pro upgrades for individuals, a hard-capped 100-seat Founding Member launch offer, and active-client seat packaging for Month-3 B2B2C coaches. Billing handled via Merchant of Record (**Lemon Squeezy / Paddle**) with a **14-day no-questions-asked refund guarantee**.

### Tier Overview

| Tier | Price | Billing / Cap | Target Persona | Value Metric |
| :--- | :--- | :--- | :--- | :--- |
| **Free Forever** | \$0 | Always free (includes 14-day full Pro Reverse Trial on signup, no card) | Casual lifters, calculator visitors, Apple Notes switchers | Unlimited logging (core utility + viral wedge) |
| **Founding Member** *(Launch Only)* | **\$29/yr** *(locked while active)* **or \$49 one-time** *(lifetime)* | Strictly capped at **100 total seats** (numbered badge #1–#100) | Alpha testers, early waitlist lifters, science-based early adopters | Early-adopter Pro access (all V1/V1.x BME features) |
| **GymBro Pro** *(Recommended)* | **\$9.99/mo** or **\$69/yr** *(effective \$5.75/mo — save 42%)* | Monthly or annual subscription | Science-based gym lifters, busy home/bodyweight lifters, injury-conscious pros | Full BME intelligence & consistency suite |
| **GymBro Coach** *(Month 3 B2B2C)* | **\$39/mo** or **\$390/yr** *(2 months free)* | Includes up to **20 active clients** (+\$2/mo per extra active client; Studio tier \$79/mo for 50 clients later) | Independent online strength/hypertrophy coaches & return-to-lifting physios | Active coached clients (Pro included for each active client) |

### Free vs. Pro vs. Coach Feature Matrix

| Capability | Free Forever | Founding Member / Pro | Coach (Month 3) |
| :--- | :---: | :---: | :---: |
| Unlimited Notepad Logger (`full_gym`, `dumbbells_only`, `bodyweight_home`) | ✅ | ✅ | ✅ (All clients) |
| Body Goal selection + Weekly Body-Goal Progress Bars & Streak | ✅ (1 active goal) | ✅ (Switch anytime) | ✅ (Per client) |
| Workout history & blended Epley/Brzycki e1RM tracking | ✅ | ✅ | ✅ |
| 2D Biomechanics & Movement-Match Card | ✅ (1-time card) | ✅ (Unlimited re-runs) | ✅ (Shareable client intake links) |
| Anthropometry-adjusted Movement Impact Scores & Equipment-Aware Swaps | Preview on Card | ✅ Live on every exercise | ✅ |
| Calibrated RIR (Bayesian bias filter) + Velocity-Loss next-set cues & stop alerts | — | ✅ | ✅ |
| Bodyweight leverage progression cues (`progress_leverage` & tempo/load prompts) | — | ✅ | ✅ |
| **20-Minute Rescue Mode** (auto-triggered on low readiness or <= 25 min, gym or home) | — | ✅ | ✅ |
| **5-Site Muscle–Tendon Imbalance Radar** & ACWR alerts (+ zero-machine 3 s iso holds) | — | ✅ | ✅ (Weekly client risk digest) |
| Sleep / AM-PM / Morning HRV (`lnRMSSD`) daily readiness scaling | — | ✅ | ✅ |
| 1-Click Strong & Hevy CSV Importer (replays 12 weeks into BME baselines) | — | ✅ | ✅ (Bulk client onboarding) |
| Automated Weekly BME Training & Tendon Digest email | — | ✅ | ✅ (Coach roster summary) |
| Multi-client dashboard & Pro access included for active clients | — | — | ✅ (Up to 20 active clients) |

### Strategic Rationale & Pricing Guardrails
1. **Why Free stays genuinely useful (without cannibalizing Pro):** Free delivers the complete notepad logging habit, weekly progress bars, e1RM history, and the shareable 2D Biomechanics Card—making GymBro immediately better than Apple Notes and fueling organic referrals—while gating the *live adaptive intelligence* (RIR calibration, movement swaps, auto-Rescue Mode, 5-site Tendon Radar, readiness scaling, CSV replay) where serious lifters get recurring weekly ROI.
2. **Why a 14-day Reverse Trial (no credit card):** Lifters experience Calibrated RIR next-set cues, Movement Swaps, and Rescue Mode automatically for their first 2 weeks. At Day 14, non-upgraders keep 100% of their logs and drop smoothly to Free Forever—never holding user workout data hostage.
3. **Why Pro is \$9.99/mo (\$69/yr) instead of \$7.99/mo:** Sits squarely in the prosumer ~\$10/mo benchmark alongside MacroFactor (\$11.99/mo / \$71.99/yr), avoids the low-price/high-churn trap of \$3–\$5 passive loggers (Strong/Hevy), and still undercuts RP Hypertrophy (~\$34.99/mo) by **3.5x** while anchoring Founding Member pricing as an unmistakable bargain (58% off annual).
4. **Why Founding Member is capped at 100 seats (\$29/yr or \$49 lifetime):** Deterministic client-side BME math + lightweight Neon Postgres storage keeps marginal COGS near \$0/user, making 100 lifetime seats safe for immediate launch cash (\$1,000–\$4,500 target) and evangelism. Lifetime covers all V1/V1.x Pro features; any future high-COGS cloud compute add-ons (e.g., server-side V2 video kinematics) are explicitly scoped as optional add-ons.
5. **Why Coach includes Pro for active clients (\$39/mo for 20 clients = \$1.95/client):** Eliminates the coach objection of double-charging clients, delivers >75:1 ROI against typical \$150–\$300/mo coaching fees, and builds a self-sustaining B2B2C acquisition loop when coached clients graduate into individual Pro subscribers.
6. **Price-Revision Trigger:** After Gate 4, if Pro trial-to-paid conversion exceeds 40% with <3% monthly churn, test stepping new-user Pro pricing to \$11.99/mo (\$89/yr) on new signups first without touching Founding Members.

## Alpha KPIs (Finalize in Sprint 4 via `metrics-dashboard` skill)
- [ ] Calculator-to-waitlist conversion %
- [ ] Day-1 onboarding completion % (Body Goal + 4 proportions)
- [ ] **Week-4 Consistency Rate** (% of users maintaining a 4-week streak via normal or Rescue Mode)
- [ ] Founding Member conversion %
