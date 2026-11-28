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
- *"Build the body you want, matched to your bone structure—logged as fast as Apple Notes, backed by biomedical engineering."*

## Non-Medical / SaMD Compliance Guardrail
- Position strictly as **general wellness, biomechanical load estimation, and training optimization software**.
- Never claim medical diagnosis, treatment, or guaranteed injury prevention.

## Pricing & Tier Draft (Finalize in Sprint 1, Step 1.3 via `pricing` skill)
- **Free:** Unlimited notepad logging (`squat 100kg x 6 @8`), Weekly Body-Goal Progress Bars, e1RM history, and 1-time 2D Biomechanics & Movement-Match Card.
- **Founding Member (Launch — cap 100 seats):** \$29/yr or \$49 lifetime.
- **GymBro Pro:** \$7.99/mo or \$59/yr (Anthropometry-adjusted Movement Impact Swaps, Calibrated RIR/VL autoregulation, 20-Min Rescue Mode auto-trigger, 5-site Muscle–Tendon Imbalance Radar, Sleep/AM-PM/HRV readiness scaling, Strong/Hevy CSV import).
- **GymBro Coach (Month 3 B2B2C):** \$39/mo up to 20 clients.

## Alpha KPIs (Finalize in Sprint 4 via `metrics-dashboard` skill)
- [ ] Calculator-to-waitlist conversion %
- [ ] Day-1 onboarding completion % (Body Goal + 4 proportions)
- [ ] **Week-4 Consistency Rate** (% of users maintaining a 4-week streak via normal or Rescue Mode)
- [ ] Founding Member conversion %
