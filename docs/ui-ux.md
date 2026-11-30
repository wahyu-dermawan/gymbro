# GymBro — UI/UX & Design System (`UI/UX` Thread)

> **Shared Source of Truth.** Owned by the **GymBro — UI/UX** thread. Primary skills: `ui-ux-pro-max`, `d3-viz`, `onboarding`.

## Core UX Principles (Goal-First, Zero Jargon)
1. **Goal-First Engagement (Never Lead With Physics):** Users come to build a specific body goal and stay consistent—not to measure femurs in centimeters. Lead every screen with **Body Goals, Visual Muscle Maps, Weekly Progress Bars, and Streak Protection**. Keep all 4 BME pillars working **silently under the hood** (with an optional *"Joint Care & Science Details"* drawer for hardcore lifters).
2. **Notepad Speed:** Logging a set (`incline db 26kg x 10 @8` or `pushup x 18 @8`) must take under 5 seconds with one thumb on a gym or living-room floor.
3. **Swiss Athletic Blueprint Aesthetic:** Warm paper editorial clarity—Apple Notes × Dieter Rams × Apple Health. Calm, approachable, high contrast; **strictly zero dark-navy/neon-cyan AI slop, zero emojis, zero sci-fi HUD codes (`CH_01`, `DATUM // 0.00`), and NEVER hand-code anatomical human `<path>` blobs in SVG.**

## Design Deliverables Queue
- [x] **Sprint 2:** Visual tokens (**Swiss Athletic Blueprint** light editorial default) + **15-Second Body-Goal Blueprint (`/blueprint`)** Mobile, Desktop & Shareable `1080×1350` Poster Card using MIT `body-highlighter` Muscle Map (`ui-ux-pro-max`). → See [Sprint 2 & Core App Design Spec](#sprint-2--core-app-design-spec--body-goal-blueprint--notepad) below.
- [x] **Sprint 3:** 15-second Goal-First Onboarding (`/app/onboarding`) + 1-click Strong/Hevy CSV skip-ahead entry + 20-Min Rescue Mode & Collapsible Joint Care Drawer (`/app`) in Stitch (`onboarding` + `ui-ux-pro-max`). → See [Sprint 3 Design Spec](#sprint-3-design-spec--onboarding-rescue-mode--joint-care-drawer) below.
- [ ] **Sprint 5:** Contextual Pro upgrade screen triggered after genuine "aha" moments (`paywalls` + `cro`).

---

## Sprint 2 & Core App Design Spec — Body-Goal Blueprint & Notepad

Implements the **Goal-First & Engagement Pivot** (`/blueprint`, with `/calculator` redirecting cleanly) and the core daily logger (`/app`).

> [!IMPORTANT]
> **Hard Visual Rule (All Threads):** **NEVER hand-code anatomical human body `<path>` blobs in SVG.** Always use verified commercial-safe open-source anatomy assets (`body-highlighter` or `MuscleMapJS`, **MIT**) for human muscle maps, `yuhonas/free-exercise-db` (**The Unlicense**) for exercise thumbnails, and reserve `d3-scale`/`d3-shape` strictly for optional pure-geometry Science Details overlays.

### Clean Google Stitch Project (Source of Design Truth)

| Item | Stitch ID |
| :--- | :--- |
| **Project** — `GymBro` *(Clean Goal-First Workspace)* | `projects/14395659820669152829` |
| **Web URL** | https://stitch.withgoogle.com/projects/14395659820669152829 |
| **Design System** — `Swiss Athletic Blueprint` | `assets/7c87df2a76e9426288a268b91564730f` |
| **Screen 1 — Mobile `/blueprint` (375px)** — 15-Sec 3-Tap Body-Goal Blueprint | `projects/14395659820669152829/screens/6a56e2f5a6c245a6b5397bdd57ed6968` |
| **Screen 2 — Desktop `/blueprint` (1440px)** — 5/12 sticky 3-tap builder + 7/12 live Blueprint | `projects/14395659820669152829/screens/42a8aa775699445fa9ec503d53f2aea0` |
| **Screen 3 — Shareable Poster Card (`1080×1350`)** — "My V-Taper Blueprint" PNG artifact | `projects/14395659820669152829/screens/8402b8727aaf44f59a6af8731cb3530c` |
| **Screen 4 — Mobile `/app` (375px)** — 5-Sec Workout Notepad + Live Goal Muscle Map + Rescue Mode | `projects/14395659820669152829/screens/e73eb507274b40cabbf698dfff740977` |
| **Screen 5 — Mobile `/app/onboarding` (375px)** — 15-Sec 3-Tap Goal-First Onboarding + Strong/Hevy CSV Entry | `projects/14395659820669152829/screens/ec3b7731795c47d4bba5980c7bc4c6b4` |
| **Screen 6 — Mobile `/app` Rescue + Drawer (375px)** — Active 20-Min Rescue Mode + Expanded Joint Care & Science Details Drawer | `projects/14395659820669152829/screens/aa95504028e6463289cb034a03b4823a` |

### Visual Tokens (`Swiss Athletic Blueprint`)

```css
:root, [data-theme="light"] {
  --font-sans: "Inter", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace; /* tabular numbers only */

  --color-bg: #F7F6F2;                /* Warm archival paper */
  --color-surface: #FFFFFF;           /* Crisp white cards */
  --color-surface-raised: #F2F1EC;    /* Subtle stone pill / chip surface */
  --color-border: #E4E2DC;            /* Uniform 1px hairline border */
  --color-fg: #141413;                /* High-contrast graphite ink */
  --color-fg-muted: #5F5D57;          /* Warm slate secondary text */
  --color-primary: #141413;           /* Solid graphite CTA & selected state */
  --color-on-primary: #FFFFFF;
  --color-success: #2F7D4F;           /* Streak / fresh-joint status */

  /* Strictly Functional Muscle & Load Accents */
  --muscle-primary: #B4471A;          /* Dieter Rams burnt orange — Primary goal muscles & Smart Swap border */
  --muscle-secondary: #1F4FD1;        /* Cobalt blue — Supporting muscles */
  --anatomy-base: #EFECE6;            /* Neutral human body silhouette fill */
  --anatomy-stroke: #141413;          /* Clean hairline body outline */

  --radius-btn: 8px;
  --radius-card-sm: 12px;
  --radius-card-lg: 16px;
  --radius-pill: 9999px;
  --touch-min: 44px;
}
```

### 15-Second `/blueprint` Flow (Zero Tape Measure Required)
1. **Tap 1 — Choose Your Body Goal:** 5 tappable cards mapped 1:1 to `BODY_GOAL_PROFILES` (`v_taper_aesthetics`, `balanced_hypertrophy`, `body_recomp`, `glute_lower_focus`, `athletic_strength`).
2. **Tap 2 — Where You Train:** 3-segment control mapped 1:1 to `isExerciseAvailable()` (`full_gym`, `dumbbells_only`, `bodyweight_home`).
3. **Tap 3 — Quick Squat Feel Check (Zero Tape Measure!):** *"When you squat, what happens naturally?"* -> 3 relatable chips mapped directly to `anthropometryFromFeel(feel)` in `src/engine/pillar3_anthropometry.ts`:
   - `forward_lean` — *"Lean forward / feel glutes & back"*
   - `balanced` — *"Balanced"*
   - `upright` — *"Stay upright / feel quads"*
   - *(Tiny collapsible link below: `"Enter exact proportions (optional)"` for the 5% of science lifters who want custom cm inputs.)*
4. **Instant Blueprint Payoff:**
   - **Standing Front + Back Muscle Map (`body-highlighter`, MIT):** Highlights priority goal muscles (`#B4471A`) and supporting muscles (`#1F4FD1`) on a pure white stage.
   - **Weekly Muscle Target Bars:** Clean tabular set targets (`Side Delts 14 sets/wk`, `Lats & Back 14 sets/wk`, `Chest 12 sets/wk`, `Quads 8 sets/wk`).
   - **Top 3 Highest-Impact Moves + Smart Swap Card:** Plain-English payoff from `evaluateMovementImpact()` with zero physics jargon.
   - **Streak Shield — 20-Min Rescue Mode Preview:** Shows the exact 3-move busy-day fallback workout (`Saves your streak`).
   - **1-Tap Share (`Download Blueprint Card PNG` + `Copy Plan`) + Single-Field Email Waitlist.**

### Implementation Notes for Sprint 2.4 (`Code` Thread)
- Scaffold **Vite + React + TypeScript + Tailwind CSS** + **Hono** API on **Cloudflare Workers (\$0/mo)** importing `src/engine/` directly (`anthropometryFromFeel`, `analyzeAnthropometry`, `evaluateMovementImpact`, `BODY_GOAL_PROFILES`, `isExerciseAvailable`).
- Install **`body-highlighter` (MIT)** for the Front + Back human muscle map (zero hand-coded anatomical SVGs!).
- Export the `1080×1350` PNG card via pure SVG + `<canvas>` (`XMLSerializer` -> `toBlob('image/png')`) with zero `html2canvas` bloat.
- Pull exact layout/HTML reference from Stitch via `get_screen` on `projects/14395659820669152829` screen IDs above; CSS tokens in this file win over any drifted hex values.

---

## Sprint 3 Design Spec — Onboarding, Rescue Mode & Joint Care Drawer

Implements the **15-Second Goal-First Onboarding** (`/app/onboarding`), **1-Click Strong / Hevy CSV Import** skip-ahead entry point, active **20-Minute Rescue Mode**, and collapsible **Joint Care & Science Details** drawer inside `/app` — strictly adhering to the **Swiss Athletic Blueprint** light editorial system (`assets/7c87df2a76e9426288a268b91564730f`).

### Additional Sprint 3 Semantic Status Tokens

```css
:root, [data-theme="light"] {
  --color-success-bg: #EDF6F0;        /* Soft tint behind Streak / Fresh Joint pills */
  --color-watch: #B4690E;             /* Warm editorial amber — Patellar/tendon watch accent */
  --color-watch-bg: #FDF6EC;          /* Warm cream background for Watch coaching card */
  --color-watch-border: #E8D5B7;      /* 1px hairline border for Watch card */
}
```

### 1. 15-Second Goal-First Onboarding (`/app/onboarding`)
*Reference Stitch Screen 5:* `projects/14395659820669152829/screens/ec3b7731795c47d4bba5980c7bc4c6b4`

- **Activation Goal (Minimum Path to Value):** Zero tape measure, zero textbook jargon, zero blank-slate dead ends. Users land directly on a pre-seeded 3-tap flow with **Endowed Progress** (3-segment hairline progress bar starting at Step 1 filled, live `"First session ready"` summary card) and launch straight into Day 1 logging in `/app`.
- **Top Header + Strong / Hevy CSV Skip-Ahead Entry Point:**
  - Left: Crisp `GymBro` geometric wordmark (omit any placeholder version/archive tags in production code).
  - Right: Compact `#F2F1EC` pill chip (`1px #E4E2DC`, `>=44px` expanded touch target, monochrome upload SVG) labeled **`Import Strong / Hevy CSV`**.
  - **CSV Import Sheet Behavior:** Tapping opens a clean modal/bottom sheet with drag-and-drop / file-picker for `.csv` exports from **Strong** or **Hevy**, auto-detects schema, replays up to 12 weeks through `src/engine/` to seed e1RM, RIR bias, and 5-site tendon baselines, displays matched exercise count + ready summary (`"12 weeks imported · 48 sessions replayed"`), and routes straight to `/app`.
- **3 Ultra-Fast Taps (Single Calm Scrollable Screen):**
  1. **`01 · BODY GOAL`:** 5 tappable `#FFFFFF` cards (`12px` radius, `>=52px` height, `role="radiogroup"`) mapped 1:1 to `BODY_GOAL_PROFILES` (`v_taper_aesthetics`, `balanced_hypertrophy`, `body_recomp`, `glute_lower_focus`, `athletic_strength`). Selected card uses `2px #141413` border, solid `#141413` check circle, and `#B4471A` burnt orange focus dot.
  2. **`02 · WHERE YOU TRAIN`:** Full-width 3-segment control (`Full Gym` | `Dumbbells Only` | `Home Bodyweight`) mapped to `isExerciseAvailable()`. Active segment uses solid `#141413` pill with `#FFFFFF` text. Helper copy confirms swaps & rescue workouts auto-match gear.
  3. **`03 · SQUAT FEEL CHECK`:** *"When you squat, what happens naturally?"* -> 3 full-width selectable cards (`Lean forward`, `Balanced`, `Stay upright`) mapped to `anthropometryFromFeel()`. Selected chip displays subtle `#1F4FD1` cobalt `"Auto-tuned"` pill. Directly underneath sits a low-emphasis collapsible link (`"Enter exact proportions in cm (optional)"`) expanding clean Femur / Torso / Height inputs for advanced users.
- **Compiled Preview Card & Sticky Footer CTA:**
  - Live white card with `#2F7D4F` ready dot, tabular JetBrains Mono ribbon (`V-TAPER · FULL GYM · 4 MOVES · ~42 MIN`), and reassurance line (`"14-day Pro Reverse Trial included — no credit card required"`).
  - Sticky bottom safe-area CTA bar with full-width `#141413` button (`52px` height, `8px` radius): **`Start First Workout →`** + `"Free forever logging · Change goal or gear anytime"`.

### 2. Calm 20-Minute Rescue Mode (`/app` Rescue State)
*Reference Stitch Screen 6 (Top Half):* `projects/14395659820669152829/screens/aa95504028e6463289cb034a03b4823a`

- **Trigger Conditions:** Auto-suggested (non-intrusive banner or active state) when Pillar 4 readiness detects `<6h` sleep, suppressed morning HRV, or user toggles `"Only have 20 min today"`. Can be exited anytime via top-right `"Switch to Full"` link.
- **Hero Rescue Card (`#FFFFFF`, `1px #E4E2DC`, `3px #2F7D4F` left accent bar):**
  - Headline **`20-Min Rescue Session`** paired with `#EDF6F0` / `#2F7D4F` shield-check pill **`Saves your 4-week streak`**.
  - Plain-English calm framing: *"Low sleep logged (5.5h). 3 essential moves, 2 sets each — protects your V-Taper momentum without burnout."*
  - Tabular JetBrains Mono footer (`18 MIN EST. · 6 TOTAL SETS · FULL GYM`) + 1-tap burnt orange **`Use Home Bodyweight`** fallback link for travel/living-room days.
- **3 Essential Notepad Exercise Cards:** Compact single-screen stack (2 sets each, highest goal-impact movements for selected equipment) with `#B4471A` primary / `#1F4FD1` supporting muscle tags, JetBrains Mono targets (`2 × 8–10 @ RPE 8`), completed green check chips (`26kg × 9`), and 1-tap graphite `Log set` buttons (`>=44px` tap targets).

### 3. Collapsible Joint Care & Science Details Drawer (`/app` Bottom Sheet)
*Reference Stitch Screen 6 (Bottom Half):* `projects/14395659820669152829/screens/aa95504028e6463289cb034a03b4823a`

- **Collapsed Entry Point (Default on `/app`):** Unobtrusive summary pill/bar (`"Joint Care · 4 fresh, 1 watch"`) keeping the main workout notepad strictly Goal-First (Iceberg Rule).
- **Expanded Bottom Sheet (`#FFFFFF`, `24px` top radius, `1px #E4E2DC` hairline border, warm scrim `rgba(20,20,19,0.35)`, drag handle + accessible close button):**
  - **Anatomical Body Status Map (`body-highlighter`, MIT):** Dual Anterior & Posterior silhouette rendered via the open-source **`body-highlighter`** package (neutral `#EFECE6` base, `#141413` hairline stroke) highlighting fresh tendon/joint sites in `#2F7D4F` green and any watch site (e.g., patellar/quad-tendon region) in `#B4690E` amber, paired with a compact 2-item legend (`4 sites fresh` / `1 site watch (Patellar)`).
  - **Plain-English Coaching Cards (Zero Jargon Default):**
    - Watch Card (`#FDF6EC` bg, `1px #E8D5B7`, `3px #B4690E` left stripe): **`Patellar watch — slow 3s tempo suggested`** + actionable cue (*"Recent quad load rose faster than tendon pace. Use a controlled 3-second lowering phase today or add 3×30s isometric holds."* — works with zero machines for home users).
    - Fresh Row (`#FFFFFF`, `1px #E4E2DC`): Green check icon + **`All other joints fresh`** (*"Shoulders, elbows, low back & Achilles recovering on track."*).
  - **Progressive Disclosure Toggle (`Show Science Numbers`):** Off by default for casual lifters; toggling ON reveals a crisp 3-column JetBrains Mono tabular strip inside the card (`ACWR` | `PATELLAR RATIO` | `RIR BIAS`) with plain context captions (`Safe ceiling 1.45`, `Load vs capacity`, `Fatigue buffer`).
  - **Non-Medical Wellness Micro-Disclaimer:** Mandatory grounded 11px `#5F5D57` footer: *"General wellness and biomechanical load estimation only — not medical diagnosis, treatment, or injury prevention."*

### Implementation Guardrails for Sprint 3 (`Code` Thread)
1. **Hard Anatomy Rule:** NEVER copy the inline `<svg>` silhouette paths from Stitch Screen 6's HTML output! Always render the Front + Back status map using MIT **`body-highlighter`** mapped from Pillar 2's 5 tendon sites.
2. **Design Token Authority:** Enforce `docs/ui-ux.md` tokens (`#F7F6F2` warm paper canvas, `#FFFFFF` cards, `#E4E2DC` 1px borders, `#141413` ink/CTA, `#B4471A` primary highlight, `#1F4FD1` supporting, `#2F7D4F` streak/fresh, `#B4690E` watch) over any Stitch Tailwind hex drift, and strip any placeholder chrome (`v2.4`, `GYMBRO / ARCHIVE`, `ARCHIVAL CALIBRATION`).
3. **Accessibility & Mobile Ergonomics:** All cards, segmented controls, switches, and close buttons `>=44×44px` hit area; `aria-expanded` / `aria-modal` + Escape key & focus trap on the Joint Care drawer and CSV import modal; never convey fresh/watch state by color alone (pair icon + explicit text label).
