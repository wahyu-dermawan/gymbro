# GymBro — Growth & Go-To-Market (`Marketing` Thread)

> **Shared Source of Truth.** Owned by the **GymBro — Marketing** thread. Grounded in `.agents/product-marketing.md` and `docs/product.md`.

---

## Locked Decision: Top 2 Zero-Budget Growth Channels (Weeks 1–8)

For the next 8 weeks (pre-launch through Gate 4: **20–50 paying Founding Members, $900–$2,500 initial revenue**), GymBro operates on **$0 paid ad spend** and **~5–6 hours/week of solo-founder distribution time**. We focus exclusively on **2 tightly coupled channels** and ignore every other channel until Month 3:

1. **Channel #1 (Primary Seeding Engine): Science-Based & Home Lifting Reddit Communities**
   - Target subreddits: `r/weightroom`, `r/naturalbodybuilding`, `r/hypertrophy`, `r/bodyweightfitness`, `r/homegym`, and `r/Fitness` (Daily / Moronic Monday / standalone educational breakdowns).
   - Role: Solves the cold-start problem with the highest ICP density on the internet—lifters who already track RIR/volume in Strong, Hevy, or spreadsheets and actively debate squat levers, femur length, and home hypertrophy.
2. **Channel #2 (Compounding Flywheel): Shareable 2D Biomechanics Card Viral Loop**
   - Mechanism: Zero-login 30-second **2D Body-Goal & Squat/Deadlift Lever Analyzer** (`src/engine/pillar3_anthropometry.ts` + `pillar0_goals_consistency.ts`) → generates a downloadable PNG + copy-paste Reddit/Discord lever card → shared organically in lifting group chats, Discords, Reddit form-check threads, and IG Stories → drives new lifters back into the calculator and Founding Beta waitlist.
   - Role: Multiplies every Channel #1 seed post with **$0 marginal cash CAC** and **decreasing marginal founder-time CAC**, overcoming Reddit's anti-spam posting frequency cap.

**Explicitly Cut / Deferred Until Month 3+:**
- **X (Twitter) Science-Based Fitness / Build-in-Public** — Cut for Weeks 1–8. Cold-start link suppression and daily reply-guy effort (~5–7 hrs/wk) produce poor 8-week ROI. Revisit in Month 3 for B2B2C Coach outreach and micro-creator partnerships. *(Organic card shares posted to X by users are still captured passively by Channel #2.)*
- **YouTube Shorts / TikTok Biomechanics Video** — Cut for Weeks 1–8. High solo-founder production overhead (~6–10 hrs/wk), low bio-link click-through rate, and skew toward younger program-hoppers with low willingness to pay and high 30-day churn. Revisit post-Gate 4 once revenue validates top-converting hooks.
- **Paid Ads / Sponsorships / Cold Outbound B2C** — Excluded ($0 budget constraint).

---

## Part 1: Acquisition Channel Evaluation (`acquisition-channel-advisor`)

### Baseline Unit Economics & Modeling Assumptions (Pre-Launch — Calibrate Weekly in Weeks 2–8)
> *Note: All pre-launch figures below are labeled working assumptions for an 8-week zero-budget sprint. Per `acquisition-channel-advisor` rules, true scale/kill judgments require channel-tagged cohort data once live (track CAC, activation, and Week-4 retention by source—never vanity clicks).*

- **Cash Ad Budget:** `$0/month` (all channels have `$0` direct cash CAC).
- **Founder Time Valuation (Opportunity Cost Proxy):** `$50/hr` (used to compute *Effective Time-Adjusted CAC* so we don't hide solo-founder burnout behind "$0 CAC").
- **Target Blended Revenue & LTV Assumptions:**
  - **Founding Member Launch ARPU (Weeks 5–8):** `~$39` average upfront cash (`$29/yr` and `$49 lifetime` mix), `~92%` gross margin after Merchant of Record fees (`~$36` net contribution).
  - **Steady-State Pro LTV (Post-Launch):** `~$65–$85` (based on locked `$9.99/mo` or `$69/yr` in `docs/product.md`, ~7–9 mo average monthly lifespan or ~1.25× annual retention; conservative planning LTV = **`$65`**).
  - **Month-3 Coach Expansion Upside:** `$39/mo` (`~$350+` 12-mo LTV) for coaches discovered organically through the same channels.

### Head-to-Head Channel Matrix (8-Week Sprint Horizon)

| Channel Evaluated | Cash CAC | Est. 8-Wk Founder Time | Est. 8-Wk Paid Conversions | Effective Time-Adjusted CAC | Est. LTV:CAC (Time / Cash) | Customer Quality (ICP & Retention) | Scalability & CAC Trend | Strategic Fit (PLG Wedge) | Decision (Weeks 1–8) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Reddit Science & Home Lifting Communities** | `$0` | ~20 hrs (~2.5 hrs/wk) | 15–30 Founding Members | `$33–$67` (~0.7–1.3 hrs/cust) | **1.1–1.7× (Time)** / **∞ (Cash)** *(improves to >2.5× via Loop multiplier)* | **High** — Peak ICP fit (Strong/Hevy users, RIR/SFR nerds, serious home/BW lifters); high CSV import & Week-4 retention | **Medium** — Subreddit anti-spam limits direct frequency; stable CAC if teach-first | **Very High** — Long-form biomechanics breakdowns match brand voice & zero-login tool | **SELECT (#1) — Test & Optimize** |
| **2. Shareable 2D Biomechanics Card Viral Loop** | `$0` | ~18 hrs (~10h build/polish + 1h/wk opt) | 8–20 incremental Founding Members | `$45–$112` *(drops toward `$0` post-Wk 8)* | **0.6–1.2× in Wk 1–8 → >5:1 by Mo 3** / **∞ (Cash)** | **High** — Peer-referred lifters arrive pre-sold on their lever "aha"; also seeds Month-3 coaches | **High** — **Decreasing CAC**; compounds on top of every future channel; dark-social resilient | **Very High** — Product-native to `pillar3_anthropometry.ts`; zero algorithm dependency | **SELECT (#2) — Build & Optimize** |
| **3. X (Twitter) Science Fitness / Build-in-Public** | `$0` | ~45 hrs (~5.5 hrs/wk) | 2–5 Founding Members | `$450–$1,125` (~9–22 hrs/cust) | **<0.15× (Time)** 🚨 | **Medium-High** — Good science literacy, but heavy creator/coach ratio vs. everyday logger switchers | **Low (8-wk)** — Brutal cold-start; external links throttled; takes 4–6 mo to build reach | **Medium** — Better for Month-3 B2B2C Coach networking than Week-2 B2C volume | **CUT / DEFER (Month 3)** |
| **4. YouTube Shorts / TikTok BME Breakdowns** | `$0` | ~60 hrs (~7.5 hrs/wk) | 3–8 Founding Members | `$375–$1,000` (~7.5–20 hrs/cust) | **<0.20× (Time)** 🚨 | **Low-Medium** — High vanity views, low bio-link conversion, younger program-hoppers, high 30-day churn | **High TAM, Terrible 8-wk Magic Number** — Production bottleneck for solo engineer | **Low (Pre-Gate 4)** — Feed viewers rarely stop to measure femur/tibia with a tape measure | **CUT / DEFER (Post-Gate 4)** |

### Why Only These 2 Channels Win Together (Channel-Product Fit)
- **Channel #1 solves the Viral Loop's cold-start trap:** A viral loop with zero initial visitors produces zero users (`0 × K = 0`). Reddit delivers immediate, high-intent traffic in Week 2 without needing an existing follower base.
- **Channel #2 solves Reddit's frequency cap:** You cannot post links on `r/weightroom` or `r/bodyweightfitness` every other day without getting banned. Channel #2 turns every single high-effort Reddit post into a **1.25× to 1.7× traffic multiplier** as lifters compare lever cards in comments, gym group chats, and Discord servers.
- **Guards against `acquisition-channel-advisor` pitfalls:**
  - *No vanity metrics (Pitfall #3):* We judge both channels on **Calculator → Waitlist %**, **Week-1 Active Logging (3+ sets/sessions)**, **Week-4 Consistency Retention**, and **Founding Member Paid CVR**—not Reddit upvotes or impressions.
  - *No blended blind spots (Pitfall #4):* Every link uses source-specific UTMs (`utm_source=reddit&utm_campaign=<subreddit>_<topic>` vs. `utm_source=card_share&utm_medium=viral`) stored on waitlist & user signup records in Neon Postgres.
  - *No single-channel fragility (Pitfall #8):* Even within our 2-channel cap, Channel #1 spans 6 distinct subreddits across two core personas (gym + home/bodyweight), while Channel #2 operates across dark social (WhatsApp/iMessage/Discord), Reddit comments, and organic social screenshots.

---

## Part 2: Growth Loops Architecture (`growth-loops`)

### Step 1: Core Product Value & Friction Map
- **Pre-Signup Wedge Value (<30s, zero login):** Pick Body Goal + Equipment (`Full Gym`, `Dumbbells Only`, `Home Bodyweight`) + enter 4 proportions (height, torso, femur, tibia) → immediately see 2D squat/deadlift stick-figure mechanics, trunk lean angle, Hip:Knee torque ratio, and Top 3 bone-matched exercises for their gear.
- **In-App Core Value (<5s/set):** Log a set like Apple Notes (`squat 100kg x 6 @8` or `pushup x 18 @8`) → get calibrated next-set RIR/velocity-loss guidance, Weekly Body-Goal Progress Bars, 20-Min Rescue Mode on low-sleep/busy days, and silent 5-site Muscle–Tendon load balance.
- **Key Friction Points to Design Out:**
  1. *Tape-measure hesitation:* Lifters browsing on the couch won't grab a tape measure unless there is a fast visual guide **plus** an instant *"Estimate my build"* slider/preset mode (e.g., Long Femurs / Average / Long Torso) they can refine later.
  2. *Switching inertia from Strong/Hevy:* Neutralized at Gate 3/4 via 1-click Strong/Hevy CSV import.
  3. *Skepticism of "AI" fitness hype:* Neutralized by showing exact cited equations (Demers et al., 2018; Bohm et al., 2015) and explicit non-medical scope.

### Step 2: Ranked Evaluation of All 5 Growth Loop Types

| Rank | Loop Type | GymBro Application | Fit Score | Decision & Timing |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Viral Loop (Artifact Sharing)** | **2D Biomechanics Card:** Lifter runs free zero-login lever analyzer → exports clean PNG card or copy-paste text summary → posts in Reddit comments, lifting Discords, or gym-bro DMs → peers click through to test their own proportions. | **9.5 / 10** | **PRIMARY LOOP — Build in Week 2, optimize Weeks 3–8** |
| **2** | **Collaboration Loop** | **Coach-to-Client Intake & Load Digest:** Independent coach/physio sends a 60-sec anthropometry intake link to 10–20 clients → clients generate cards & log workouts in GymBro → coach monitors weekly goal & tendon-load flags (`$39/mo` tier). | **8.5 / 10** | **SECONDARY LOOP — Layer in Week 8 / Month 3 (Gate 4+)** |
| **3** | **Usage Loop** | **Milestone & Audit Cards:** After importing 12 weeks of Strong/Hevy CSV or completing a 4-week consistency streak (including Rescue Mode saves), user gets a 1-tap shareable progress/lever audit card for Reddit/Discord check-ins. | **7.0 / 10** | **LIGHTWEIGHT ADD-ON — Weeks 5–7 (Post-Gate 3)** |
| **4** | **Referral Loop** | **Founding Member "+1 Buddy Pass" / Give-Get Month:** Paying Founding Member gets 1–2 invite passes for training partners (discounted seat or +1 free month Pro). | **5.5 / 10** | **DEFER — Month 3+** *(avoid eroding `$29/yr` Founding margins early)* |
| **5** | **User-Generated Loop** | **Public Workout Feed / Routine Marketplace** (Hevy/Strava clone). | **2.0 / 10** | **SKIP (Anti-Pattern)** — Directly violates GymBro's anti-persona & minimalist notepad positioning. |

### Step 3: Primary Loop Mechanics — 2D Biomechanics Card Viral Loop

```mermaid
flowchart LR
    A["1. Seed Entry\nReddit BME Breakdown\nor Peer Card Click"] --> B["2. 30-Sec Aha Moment\n4 Proportions + Goal + Gear\n→ 2D Lever Stick-Figure\n& Top 3 Swaps"]
    B --> C["3. Share Trigger\nIdentity Badge + Partner\nCompare CTA (PNG + Markdown)"]
    C --> D["4. External Distribution\nReddit Replies, Lifting Discords,\nGroup Chats, IG Stories"]
    D --> E["5. Recipient Curiosity\n'What is MY Hip:Knee ratio\n& best quad swap?'"]
    E --> A
    B --> F["Waitlist & App Capture\nFounding Beta Email\n(20-28% CVR Target)"]
```

**Exact Loop Mechanics to Ship in Sprint 2 (Steps 2.1–2.4):**
1. **Trigger (Intrinsic, Never Beggy):** Fires immediately on the result screen when curiosity and identity peak—right next to the 2D squat stick-figure and Hip:Knee ratio.
2. **Intrinsic Motivation (Why Lifters Actually Share It):**
   - *Identity & Validation:* Gives concrete numbers to a frustration lifters already talk about (*"Hip:Knee Ratio 1.44 — Long-Femur Squat Build. Back Squat leans 47°; Heel-Elevated BSS scores 92/100 for my V-Taper goal"*).
   - *Friendly Comparison:* One-line prompt directly beneath the card: **"Compare levers with your lifting partner — see who's actually built for flat back squats."**
   - *Utility in Form-Check Threads:* Lifters posting form checks on Reddit/Discord love attaching objective build data.
3. **Zero-Friction Sharing Formats (Ship Both):**
   - **1-Tap Download PNG Card** (crisp dark/clinical-notepad aesthetic, `1080×1350` portrait for Stories/Discord/DMs + clean `1200×630` Open Graph preview when a link is shared). Includes subtle bottom URL (`gymbro.app/calculator?utm_source=card_share`) and the mandatory short non-medical disclaimer.
   - **1-Tap "Copy Reddit / Discord Summary" Button:** Copies a clean, non-spammy 3-line markdown block:
     ```text
     My 2D Squat Lever Profile (GymBro): Hip:Knee 1.44 | Est. Trunk Lean 47° | Goal: V-Taper (Dumbbells Only)
     Top 3 Matched Swaps: Heel-Elevated BSS (92), DB RDL (89), Incline DB Press (86)
     Run your 4 proportions (free, no login): <URL>?utm_source=card_share&utm_medium=text
     ```
4. **Conversion Bridge (Card → Waitlist):** Directly below the Share/Download buttons sits a single-field email capture tied to saving their result: *"Save your lever profile & unlock Founding Beta access (capped at 100 seats, $29/yr)."*

### Step 4: Loop Coefficient ($K$-Factor) & 8-Week Funnel Math

**Loop Coefficient Formula:** `K = s × i × c`
- `s` = Share rate (% of calculator completers who download PNG, copy Reddit/Discord snippet, or copy share link)
- `i` = Inbound visits generated per share (clicks from DMs, Discords, Reddit comment replies, Stories)
- `c` = Landing-to-calculator-completion rate for referred visitors

| Scenario | Share Rate (`s`) | Visits / Share (`i`) | Completion Rate (`c`) | Loop Coefficient (`K`) | Viral Multiplier (`1 / (1 - K)`) | Cycle Time |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Weeks 2–4 Conservative Baseline** | `15%` | `2.0` | `55%` | **`0.165`** | **`1.20×`** | 1–3 days |
| **Weeks 5–8 Optimized Target** | `25%` | `2.5` | `65%` | **`0.406`** | **`1.68×`** | 1–2 days |

*Note: We do **not** assume fantasy viral growth (`K > 1.0`). Even a realistic sub-viral loop (`K = 0.20–0.40`) acts as a 20–68% free acquisition accelerator on top of our Reddit seeding engine—and hits our Gate 2–4 goals cleanly.*

**8-Week Funnel Projection (Conservative → Target):**
1. **Channel #1 Seeded Runs (Reddit, 10–14 high-value posts + daily helpful comments over Weeks 2–8):** `400 – 800` calculator runs
2. **Channel #2 Viral Loop Runs (`K = 0.20 → 0.38`):** `+100 – 350` incremental calculator runs
3. **Total Calculator Runs:** **`500 – 1,150`** *(Gate 2 Week-2 checkpoint: `50+` runs)*
4. **Waitlist Signups (`20–28%` calculator-to-email CVR):** **`100 – 320` emails**
5. **Closed Alpha / Active Loggers (`30–40%` activation in Weeks 3–6):** **`30 – 120` active lifters** *(Gate 3 checkpoint: `20+` active lifters, `>= 30%` logging 3+ sessions/wk)*
6. **Founding Member Conversions (`12–18%` of waitlist / `35–50%` of active alpha):** **`20 – 50` paying Founding Members (`$900 – $2,500` initial revenue)** *(Gate 4 checkpoint)*

---

## Part 3: Channel Execution Rules & Non-Medical Guardrails

### Channel #1 Operating Playbook (Reddit — Zero-Spam, Teach-First)
- **90/10 Value Rule:** Every post must stand alone as genuinely useful biomechanics education even if nobody clicks a link. Include cited studies (Demers et al., 2018; Bohm et al., 2015; Refalo et al., 2023; Craven et al., 2022), clear numbers, and a visual 2D lever diagram.
- **Persona Split Across Subreddits:**
  - *Science-Based Gym Lifter:* `r/weightroom`, `r/naturalbodybuilding`, `r/hypertrophy` → Lead with femur-to-torso squat ratios, Hip:Knee torque shifts, RIR calibration bias, and Strong/Hevy CSV import.
  - *Busy Home / Bodyweight Lifter:* `r/bodyweightfitness`, `r/homegym` → Lead with real bodyweight load fractions (`0.64×` BW push-up, `0.85×` BW Bulgarian Split Squat), bone-matched home progressions, and 20-Min Rescue Mode.
  - *Injury-Conscious Lifter:* `r/Fitness` daily threads + cross-cutting breakdowns → Lead with dual-timescale muscle (~24 d) vs. tendon (~84 d) adaptation lag and sleep-adjusted PM readiness—**strictly framed as general wellness & load estimation, never medical advice**.
- **Comment-Driven Loop Ignition:** End educational posts with an engaging non-sales prompt: *"If you run your proportions, drop your Hip:Knee ratio and favorite squat variation in the comments—curious how closely the 2D static model matches what feels best for you."*
- **Mod Compliance:** Check each subreddit's self-promotion rule before posting; message mods first when sharing a free zero-login tool in strict subs (`r/weightroom`, `r/Fitness`). Never use burner accounts or fake testimonials.

### Mandatory SaMD / Non-Medical Compliance (Both Channels)
- Every Reddit post discussing Pillar 2 (tendon lag) or Pillar 4 (readiness) and every downloaded **Biomechanics Card** footer must stay strictly inside general wellness and biomechanical load estimation:
  > *GymBro is a general wellness and biomechanical load-estimation tool for training optimization—not a medical device. Outputs are mathematical estimates based on published exercise science and do not constitute medical advice, diagnosis, treatment, or injury prevention. If you experience pain or suspect an injury, consult a qualified healthcare professional.*
- Never use banned terms (`AI-powered`, `prevents injuries`, `diagnoses tendonitis`, `no excuses`, `crush it`, `toning`).

---

## Part 4: Measurement, Weekly Decision Gates & 8-Week Roadmap

### Channel & Loop Scorecard (Track Weekly by `utm_source`)

| Metric | Channel #1 (Reddit) Target | Channel #2 (Viral Card Loop) Target | Red-Flag Trigger (Optimize / Fix Immediately) |
| :--- | :--- | :--- | :--- |
| **Calculator Runs / Week** | 50+ (Wk 2) → 100+/wk (Wk 4–8) | +15–40% incremental lift over seeded runs | `< 30` runs from a standalone Reddit post → fix headline/hook or pick higher-fit sub |
| **Card Share Rate (`s`)** | N/A | `>= 15%` (Wk 2–4) → `>= 25%` (Wk 5–8) | `< 10%` after 100 runs → redesign card visual, add 1-tap Reddit markdown copy, tighten "compare with partner" prompt |
| **Loop Coefficient (`K`)** | N/A | `>= 0.15` (Wk 2–4) → `>= 0.35` (Wk 5–8) | `< 0.10` → inspect card URL visibility, OG preview image, and landing friction |
| **Calculator → Waitlist CVR** | `>= 20%` | `>= 25%` (warmer peer-referred traffic) | `< 15%` → simplify email CTA to 1 field directly under card; highlight Founding cap + free profile save |
| **Week-1 Activation (3+ Sessions)** | `>= 30%` of invited alpha | `>= 35%` of invited alpha | `< 20%` → check onboarding friction & notepad parser errors (product fix, not channel fix) |
| **Week-4 Consistency Rate** | `>= 40%` (normal + Rescue Mode) | `>= 45%` | Track by source to verify neither channel attracts low-retention tourists |
| **Founding Paid CVR & Hrs/Cust** | `>= 12%` of waitlist; `< 1.5` founder hrs/cust | `>= 15%` of waitlist; `< 0.5` marginal hrs/cust | If any subreddit yields `< 2%` waitlist or `0` alpha activations after 2 posts, cut that subreddit |

### 8-Week Channel & Loop Execution Roadmap

- **Week 1 (Sprint 1 — Gate 1): Lock Strategy & Attribution**
  - [x] Finalize `.agents/product-marketing.md` and lock Top 2 channels in `docs/marketing.md`.
  - [ ] Confirm UTM naming convention (`reddit_<sub_name>_<angle>`, `card_share_png`, `card_share_text`, `card_share_link`) for Sprint 2 build.
- **Week 2 (Sprint 2 — Gate 2): Ship Calculator + Viral Card + First 3 Reddit Seeds**
  - Spec calculator & shareable Biomechanics Card (`free-tools`, `copywriting`, `cro`), design in Stitch (`ui-ux-pro-max`, `d3-viz`), deploy live on Cloudflare (`$0/mo`).
  - Publish first **2–3 teach-first Reddit breakdowns** (1 gym lever breakdown in `r/weightroom` or `r/naturalbodybuilding`, 1 bodyweight/home lever breakdown in `r/bodyweightfitness` or `r/homegym`, plus active helpful comment participation in `r/Fitness` daily threads).
  - **Gate 2 Target:** `50+` calculator runs, baseline share rate `s` measured, first waitlist emails collected.
- **Weeks 3–4 (Sprint 3–4 — Gate 3): Optimize Viral Loop + Recruit 20–30 Alpha Lifters**
  - Audit Week-2 data: improve card download/copy friction, add "Estimate my build" quick-slider if tape-measure drop-off is >40%, and sharpen OG preview image for Discord/WhatsApp link shares.
  - Publish **2 follow-up Reddit posts** featuring anonymized aggregate insights from the first 100+ real calculator runs (*"We analyzed 150 lifters' femur-to-torso ratios—here's how squat mechanics shift across builds"*).
  - Invite first 20–30 waitlist lifters into Closed Alpha (`emails` sequence); track activation & Week-1 retention split by Reddit vs. Viral Card source.
- **Weeks 5–6 (Sprint 5–6 — Gate 4 Launch): Founding Member Launch + Usage Loop Add-On**
  - Layer lightweight **Usage Loop** inside `/app`: 1-tap shareable *"12-Week Strong/Hevy Lever & Tendon Audit"* or *"4-Week Streak Saved by Rescue Mode"* summary card for alpha lifters.
  - Execute 7-day Founding Member Launch (`$29/yr` or `$49 lifetime`, capped at 100 seats) via waitlist email sequence + 2–3 real alpha case-study breakdowns in our top-performing subreddits.
  - **Gate 4 Launch Target:** First 20–50 paying Founding Members (`$900–$2,500`).
- **Weeks 7–8 (Sprint 7–8 — Retention & Month-3 Prep): Lock Retention + Seed Coach Collaboration Loop**
  - Audit channel-level cohort retention (Reddit vs. Viral Card) and founder-hours-per-customer.
  - Launch Weekly BME Training & Tendon Digest email (`Resend` free tier) to protect Week-4+ retention.
  - **Month-3 Expansion Gate (Only AFTER 20+ paying Founding Members):** Open **Collaboration Loop** (GymBro Coach Beta at `$39/mo` via 20 personalized DMs to independent coaches/physios) and evaluate reactivating X or YouTube micro-creators using proven high-converting Reddit angles.

---

## Part 5: Free Viral Lead Magnet Spec (`free-tools` — Sprint 2, Step 2.1 — Updated for Goal-First Pivot)

> [!IMPORTANT]
> **Goal-First Pivot Update (v2):** Normal gym-goers and home lifters do **not** want to grab a tape measure and measure their femur in centimeters before getting value. Lead with the **15-Second Body-Goal Blueprint (`/blueprint`, with `/calculator` redirecting cleanly)**:
> - **3 Quick Taps (Zero Tape Measure):** 1) Body Goal -> 2) Equipment (`Full Gym | Dumbbells Only | Home Bodyweight`) -> 3) **1-Tap Squat Feel Check** (*"When you squat, what happens naturally?"* -> `Lean forward / feel glutes & back` | `Balanced` | `Stay upright / feel quads`, mapped directly via `anthropometryFromFeel()` in `src/engine/pillar3_anthropometry.ts`; exact cm proportions live inside an optional collapsible `"Enter exact proportions"` link for science lifters).
> - **Hero Visual & Shareable Artifact:** **"My [Goal] Blueprint"** featuring a clean MIT `body-highlighter` **Front + Back Muscle Map** lighting up target muscles, **Weekly Set Targets**, **Top 3 Highest-Impact Moves + Smart Swap**, and a **20-Min Rescue Mode Preview** — zero raw physics jargon on the surface.
> - **Expanded Reddit & Social Seeding:** In addition to `r/weightroom` and `r/naturalbodybuilding`, lead with relatable body-goal & consistency hooks across `r/Fitness`, `r/bodyweightfitness`, `r/homegym`, `r/gainit`, and `r/loseit`.

### Tool Identity & Core Positioning
- **Name:** GymBro **15-Second Body-Goal Blueprint** *(with optional Science / Exact Proportions mode)*
- **Route / URL:** `/blueprint` *(with `/calculator` redirect — zero-login, mobile-first React PWA page on Cloudflare Workers, `$0/mo`)*
- **Tool Type:** Interactive **Body-Goal Muscle Roadmap + Smart Exercise Match + Shareable Blueprint Card**
- **Time-to-Value Target:** `<= 15 seconds` from page load (3 taps, zero tape measure) to seeing their visual target muscle map, weekly set targets, Top 3 moves for their gear, and 20-Min Rescue Mode preview.
- **Core Rule (Never Violate):** **Zero duplicated BME math in React.** Import `anthropometryFromFeel` & `analyzeAnthropometry` (`src/engine/pillar3_anthropometry.ts`), `BODY_GOAL_PROFILES` & `evaluateMovementImpact` (`src/engine/pillar0_goals_consistency.ts`), and `EXERCISE_DB` & `isExerciseAvailable` (`src/engine/exercises.ts`) directly.

---

### `free-tools` Evaluation Scorecard

| Factor | Score (1–5) | Rationale |
| :--- | :---: | :--- |
| **Search demand exists** | 4 | High intent around *"squat biomechanics calculator"*, *"femur to torso ratio squat"*, *"best exercises for long femurs"*, *"home hypertrophy workouts"*. |
| **Audience match to buyers** | 5 | Directly filters for science-minded gym lifters and serious home/bodyweight trainees—our exact ICP for GymBro Pro & Founding seats. |
| **Uniqueness vs. existing** | 5 | Existing fitness calculators only compute TDEE, 1RM, or BMI. Almost none combine 2D rigid-body squat/deadlift levers (`Demers 2018`, `Kristiansen 2021`) with goal- & equipment-filtered movement scoring (`full_gym`, `dumbbells_only`, `bodyweight_home`). |
| **Natural path to product** | 5 | Proves GymBro's Pillar 0 + Pillar 3 brain in 30 seconds; natural next step is saving the profile into the Notepad Workout App for weekly progress bars, RIR calibration, Rescue Mode, and Tendon Radar. |
| **Build feasibility** | 5 | 100% deterministic client-side TypeScript engine already built & passing 13/13 tests—just needs a clean UI, D3/SVG stick-figure, PNG card export, and email endpoint. |
| **Maintenance burden (inverse)** | 5 | Pure client-side math (no third-party APIs, no scraping, no LLM token cost, minimal security surface). |
| **Link-building potential** | 4 | Reference-worthy utility for Reddit form-check threads, lifting Discords, fitness blogs, and coaches comparing client proportions. |
| **Share-worthiness** | 5 | High identity + debate value (*"Hip:Knee 1.44 — Long-Femur Build"*), purpose-built for Channel #2's viral card loop. |
| **TOTAL SCORE** | **38 / 40** | **Strong Candidate** (`25+` threshold exceeded; Build Custom). |

---

### Step-by-Step User Flow (30-Second Zero-Login Funnel)

```mermaid
flowchart TD
    S1["Step 1: Goal & Equipment (~8s)\nPick 1 of 5 Body Goals\n+ Full Gym / Dumbbells / Home BW"] --> S2["Step 2: 4 Body Proportions (~15s)\nHeight, Torso, Femur, Tibia\n(cm or in) OR 1-Tap Build Preset\n+ Optional Arm Span & Ankle Angle"]
    S2 --> R1["Result 1: 2D Biomechanics Card\nSVG Stick-Figure + Hip:Knee Ratio\n+ Trunk Lean + Stance/Bar/DL Style\n+ 1-Tap Download PNG & Copy Text"]
    R1 --> R2["Result 2: Top 3 Highest-ROI Movements\nFiltered to User's Equipment & Levers\n+ Goal Alignment /100 + SFR\n+ Lever Mismatch Swap Callout"]
    R2 --> W1["Result 3: Founding Beta Waitlist CTA\nEmail-Only Capture (Ungated Results)\n+ Optional 1-Tap Current Tracker Chip"]
```

---

### Exact Inputs & Engine Mapping

All inputs support a **Metric (`cm`) / Imperial (`in` or `ft/in`) toggle** on the UI, converting cleanly to `cm` before calling `analyzeAnthropometry(input)`.

#### Section A — Goal & Equipment (2 Tap-Card Selectors)
1. **`bodyGoal: BodyGoal`** (5 options mapped 1:1 to `BODY_GOAL_PROFILES` in `pillar0_goals_consistency.ts`):
   - `v_taper_aesthetics` — **V-Taper & Lean Aesthetics** *(Priority: Side Delts, Lats/Back, Chest, Arms)*
   - `balanced_hypertrophy` — **Full-Body Muscle Mass** *(Priority: Quads, Chest, Lats/Back, Glutes, Side Delts)*
   - `body_recomp` — **Body Recomposition** *(Priority: Lats/Back, Chest, Quads, Glutes)*
   - `glute_lower_focus` — **Glute & Lower-Body Sculpt** *(Priority: Glutes, Quads, Hamstrings)*
   - `athletic_strength` — **Athletic Strength & Resilience** *(Priority: Quads, Glutes, Lats/Back, Chest)*
2. **`equipment: EquipmentProfile`** (3 options mapped 1:1 to `isExerciseAvailable` in `exercises.ts`):
   - `full_gym` — **Full Gym** *(Barbells, machines, cables, dumbbells)*
   - `dumbbells_only` — **Dumbbells Only** *(Home dumbbells / bench)*
   - `bodyweight_home` — **Zero-Equipment Home** *(Bodyweight only — no rack or machines)*

#### Section B — 4 Core Body Proportions (`AnthropometryInput`)
- **Required fields (4 numbers):**
  1. `heightCm` — **Height** *(Range: `140–220 cm`; default placeholder `178 cm`)*
  2. `torsoCm` — **Torso Length** *(Hip bone / greater trochanter to shoulder top / C7; range `35–75 cm`; inline 1-line landmark hint)*
  3. `femurCm` — **Femur (Thigh) Length** *(Hip crease / greater trochanter to outer knee joint line; range `30–65 cm`)*
  4. `tibiaCm` — **Tibia (Shin) Length** *(Outer knee joint line to outer ankle bone; range `28–60 cm`)*
  - *Implementation note:* `AnthropometryInput.bodyMassKg` is not used by `analyzeAnthropometry()`; pass a neutral default (`75`) internally so we never ask for weight and keep friction minimal.
- **Friction-Killer — "No Tape Measure Right Now?" Quick Build Presets:**
  - 3 one-tap proportion presets scaled automatically from entered `heightCm` (using anthropometric segment fractions) so mobile/Reddit readers can test instantly and refine with a tape measure later:
    - **Long Femurs / Shorter Torso** (`torso = 0.270 × H`, `femur = 0.268 × H`, `tibia = 0.212 × H`) → yields hip-dominant squat geometry (`trunk/thigh ~1.01`, `thigh/shank ~1.26`; at `178 cm` & default `38°` ankle: `Wide · Low bar`, `Sumo`, `1.17×` post-adjustment Hip:Knee, `33.7°` trunk lean)
    - **Balanced Proportions** (`torso = 0.295 × H`, `femur = 0.235 × H`, `tibia = 0.222 × H`) → yields balanced squat geometry (`trunk/thigh ~1.26`, `thigh/shank ~1.06`)
    - **Long Torso / Shorter Femurs** (`torso = 0.315 × H`, `femur = 0.215 × H`, `tibia = 0.225 × H`) → yields upright quad-dominant squat geometry (`trunk/thigh ~1.47`, `thigh/shank ~0.96`)
  - When a preset is active, display a subtle badge: `"Estimated from build preset. Measure with a tape for exact ratios."`
- **Collapsible "Fine-Tune (Optional)" Accordion (Closed by Default):**
  - `armSpanCm` — **Arm Span / Wingspan** *(Defaults to `heightCm` → Ape Index `1.00`; refines Conventional vs. Sumo deadlift leverage)*
  - `ankleDorsiflexionDeg` — **Ankle Mobility (Knee-to-Wall Angle)** *(Defaults to `38°`; quick 3-chip helper: Tight `30°`, Average `38°`, Mobile `44°`)*

---

### Exact Outputs Specification

#### Output 1 — Shareable 2D Biomechanics Card (Viral Artifact)
Powered directly by `const anthro = analyzeAnthropometry(input)`:
1. **2D Sagittal Squat Stick-Figure SVG (`d3-viz` — designed in Step 2.2):**
   - Renders foot/ankle, tibia tilted by usable ankle angle, femur at parallel depth (foreshortened by stance abduction), torso tilted at `anthro.squat.estimatedTrunkLeanDeg`, bar line projected vertically over midfoot, and labeled horizontal moment arms (**Hip Moment Arm** vs. **Knee Moment Arm**).
   - Live-updates when switching inputs or presets.
2. **Lever Archetype Badge (Calibrated to `pillar3_anthropometry.ts` Post-Adjustment Mechanics):**
   - *Why structural ratios + moment ratio together:* `analyzeAnthropometry()` computes `hipToKneeMomentRatio` **after** switching long-femur builds to a `wide` stance (which foreshortens the femur by `cos(34°)`). Using the engine's structural thresholds alongside the ratio keeps presets and real measurements 100% consistent (resolves the `docs/ui-ux.md` calibration note):
   - **`Hip-Dominant Build`:** `anthro.squat.hipToKneeMomentRatio >= 1.20 || anthro.ratios.trunkToThigh < 1.15 || anthro.ratios.thighToShank > 1.12`
   - **`Quad-Dominant Upright Build`:** `anthro.squat.hipToKneeMomentRatio <= 0.92 || anthro.ratios.trunkToThigh > 1.35`
   - **`Balanced Lever Build`:** otherwise
3. **Key Biomechanical Readout Grid (4 Crisp Numbers):**
   - **Hip:Knee Moment Ratio:** `anthro.squat.hipToKneeMomentRatio` (engine-verified example for 178 cm / torso 48 / femur 47 / tibia 38 / ankle 32°: `1.57×`; Long Femurs preset at default 38°: `1.17×`)
   - **Est. Parallel Trunk Lean:** `anthro.squat.estimatedTrunkLeanDeg°` (e.g., `38.3°` at 32° ankle; `33.7°` on preset at 38° ankle)
   - **Optimal Squat Setup:** `recommendedStance` stance + `recommendedBarPlacement` *(or Heel-Elevated / Unilateral cue when `equipment === 'bodyweight_home'`)*
   - **Deadlift Leverage Match:** `anthro.deadlift.recommendedStyle` *(plus lumbar lever % difference when Sumo vs. Conventional; shows posterior-chain home note when `bodyweight_home`)*
4. **Compact Card Footer (Baked Into Exported PNG):**
   - Selected Goal + Equipment pill + Top 3 movement names
   - Clean short URL watermark (`gymbro.app/calculator`)
   - Mandatory micro-disclaimer: *"2D biomechanical estimate for training optimization — not a medical device."*
5. **Dual Share Actions (Zero-Friction Channel #2 Triggers):**
   - **Button 1 (Primary):** `Download Biomechanics Card (PNG)` (`1080×1350` crisp canvas/SVG export)
   - **Button 2 (Secondary):** `Copy Reddit / Discord Summary` (copies a 3-line plain-text/markdown snippet with `?utm_source=card_share&utm_medium=text`)
   - **Partner Comparison Micro-Prompt:** *"Compare levers with a lifting partner — see who's actually built for flat back squats."*

#### Output 2 — Top 3 Highest-ROI Movements for YOUR Body & Equipment
Powered directly by `evaluateMovementImpact(ex, bodyGoal, anthro, equipment)` + `isExerciseAvailable(ex, equipment)`:

- **Deterministic Ranking Algorithm (Shared Helper — No Ad-Hoc Math):**
  1. Filter `Object.values(EXERCISE_DB)` where `isExerciseAvailable(ex, equipment)` is `true`.
  2. For non-`athletic_strength` goals, exclude ballistic drills (`!ex.isBallistic`) so plyometric jump squats don't crowd hypertrophy picks.
  3. Score every eligible movement with `evaluateMovementImpact(ex, bodyGoal, anthro, equipment)`.
  4. Sort by `goalAlignmentScore` DESC, tie-broken by `stimulusToFatigueRatio` DESC.
  5. **Muscle-Diversity Selection (Top 3):** Pick the highest-scoring exercise first; for picks #2 and #3, prefer exercises whose primary muscle (`highest weight in adjustedMuscleWeights`) has not yet been covered, prioritizing `BODY_GOAL_PROFILES[bodyGoal].priorityMuscles` (fallback to next highest score if <3 distinct muscles exist).
- **What Each Movement Card Displays:**
  1. **Rank & Exercise Name** (`#1`, `#2`, `#3` — e.g., `Bulgarian Split Squat (Unilateral)` or `Safety-Bar / Front Squat`)
  2. **Movement-to-Goal Match Score:** `goalAlignmentScore / 100` badge + **SFR** (`stimulusToFatigueRatio`)
  3. **Adjusted Muscle Stimulus Chips:** Top 2–3 muscles from `adjustedMuscleWeights` (showing live bone-lever shifts on squat/hinge lifts)
  4. **Why It Fits Your Build:** Plain-English `insight` string from `evaluateMovementImpact` (plus `progressionNext` and `bodyweightLoadFraction` badge e.g. `0.85× BW` when `equipment === 'bodyweight_home'`)
- **Biomechanical Mismatch / Swap Callout ("Why Generic Templates Fight Your Build"):**
  - Always evaluate `EXERCISE_DB.back_squat` (and `EXERCISE_DB.conventional_deadlift` on `v_taper_aesthetics` / `body_recomp`) via `evaluateMovementImpact` in the background; whenever `suggestedAlternative` is non-null, render a highlighted **Lever Watch-Out Card** showing *why* standard Back Squat or Conventional Deadlift under-delivers for their proportions and goal, paired with the exact equipment-matched swap!
- **Weekly Body-Goal Target Preview (Bridge to Core App):**
  - Compact 3–4 bar preview of `BODY_GOAL_PROFILES[bodyGoal].priorityMuscles` showing target weekly effective sets (e.g., `Side Delts: 14 sets/wk`, `Lats/Back: 14 sets/wk`, `Chest: 12 sets/wk`) with a 1-line bridge: *"Want to track these weekly bars in 5 seconds per set—with automatic 20-Min Rescue Mode when sleep or time drops?"*

#### Output 3 — Lead Capture Strategy (Waitlist & Founding Beta Bridge)
- **Gating Model:** **100% Ungated Core Output + High-Relevance Optional Waitlist Capture.**
  - *Why ungated (per `free-tools` + Channel #2 viral math):* Hard-gating the Biomechanics Card behind an email wall would crush Reddit trust and cut our viral share rate (`s`) by >70%. Giving the full card + Top 3 movements free maximizes shares, while capturing high-intent emails via a concrete product payoff directly below the results.
- **Value Exchange (What They Get for Joining):**
  - Save their 4-proportion lever profile for Day-1 onboarding into the **GymBro Notepad Workout App** (`<5s/set` logging, Weekly Body-Goal Progress Bars, Calibrated RIR, 20-Min Rescue Mode, 5-site Muscle–Tendon Load Radar, and 1-click Strong/Hevy CSV import).
  - Priority invite to the **Closed Alpha (Weeks 3–4)** + early lock on **Founding Member pricing (`$29/yr` or `$49` lifetime, capped at 100 seats)**.
- **Form Fields (Minimal Friction):**
  1. **Required:** `email` (single clean input + 1 primary CTA button)
  2. **Hidden / Auto-Captured Context (Sent with Waitlist Payload):** `bodyGoal`, `equipment`, `hipToKneeMomentRatio`, `usedPreset` (boolean), `utm_source`, `utm_medium`, `utm_campaign` (enables exact source-level LTV & alpha segmentation).
  3. **Optional Post-Submit 1-Tap Micro-Question (Zero Pre-Submit Friction):** After email submission succeeds, show 1 optional chip row: *"What do you log workouts with today?"* (`Strong` | `Hevy` | `Apple Notes / Sheets` | `RP` | `Other / None`) → feeds Strong/Hevy CSV importer priority and alpha segmentation without hurting email CVR.

---

### SEO, Credibility & Non-Medical Footer (Below the Fold)
- **Target SEO Keywords:**
  - Primary: `squat biomechanics calculator`, `femur to torso ratio squat calculator`, `squat lever calculator`
  - Secondary: `best squat variation for long femurs`, `deadlift sumo vs conventional calculator`, `body goal exercise match home bodyweight`
- **Collapsible "How the 2D Math Works" Drawer (Credibility for Science-Based Lifters):**
  - Plain-English explanation of the static-equilibrium midfoot bar-path equations + peer-reviewed citations (`Demers et al., 2018`, `Kristiansen et al., 2021`, `Murawa et al., 2020`, `von Arx et al., 2021`).
- **Mandatory Non-Medical Disclaimer (Always Visible Above Footer & On Card):**
  > *GymBro is a general wellness and biomechanical load-estimation tool for training optimization—not a medical device. Outputs are mathematical estimates based on published exercise science and do not constitute medical advice, diagnosis, treatment, or injury prevention. If you experience pain or suspect an injury, consult a qualified healthcare professional.*

---

### MVP Scope Boundaries (Keep Sprint 2 Step 2.4 Tight)

| In Scope (Ship in Week 2 — Gate 2) | Explicitly Out of Scope (Skip Until Gate 3+) |
| :--- | :--- |
| Zero-login `/calculator` page importing directly from `src/engine/` | User accounts, passwords, or cloud-saved profile logins |
| 5 Body Goals + 3 Equipment tiers + 4 proportions (cm/in) + 3 quick build presets + collapsible optional Arm Span/Ankle inputs | Photo upload / smartphone camera pose estimation (OpenCap V2) |
| Live 2D SVG squat stick-figure + Hip:Knee ratio + Lever Archetype + Stance/Bar/DL match | 3D WebGL skeletal rigging or animated lifting video |
| Deterministic Top 3 highest-ROI movements + Lever Watch-Out swap callout | Full workout logging notepad (ships in Sprint 3 `/app`) |
| 1-tap PNG Biomechanics Card download + 1-tap Copy Reddit/Discord Markdown | Social feeds, leaderboards, or public user directories |
| Email-only waitlist form + UTM capture + optional post-submit tracker chip | Multi-step onboarding questionnaires or payment checkout |

---

### Instrumentation & Gate 2 Funnel Events
Track these 6 concrete events (segmented by `utm_source` — `reddit` vs. `card_share`) so we measure pipeline, not vanity pageviews:
1. `calc_viewed` (`utm_source`, `utm_campaign`)
2. `calc_completed` (`bodyGoal`, `equipment`, `usedPreset`, `hipToKneeMomentRatio`)
3. `card_downloaded_png` (counts toward Viral Share Rate `s`)
4. `card_copied_text` (counts toward Viral Share Rate `s`)
5. `waitlist_submitted` (`email` stored with `utm_source`, `bodyGoal`, `equipment` — Gate 2 target: `>= 20%` of `calc_completed`)
6. `waitlist_tracker_selected` (optional post-submit chip: `strong | hevy | notes_sheets | rp | none`)

---

## Part 6: Goal-First `/blueprint` Landing & Card Copy (`copywriting` + `cro` — Sprint 2, Step 2.3 Refresh)

> **Copy Diagnosis (`copywriting`):** **Situation B (Real voice present).** `.agents/product-marketing.md` defines GymBro's calm, engineer-plain, anti-guilt voice and SaMD boundaries; `docs/ui-ux.md` specifies the Swiss Athletic Blueprint light editorial UI, MIT `body-highlighter` Front + Back Muscle Map, and 3-tap `/blueprint` flow (`/calculator` redirects cleanly to `/blueprint`); `docs/product.md` locks pricing (`$29/yr` locked or `$49` lifetime Founding Member capped at 100 seats; `$9.99/mo` or `$69/yr` Pro; 14-day full Pro Reverse Trial, no card required). All copy below obeys the **Goal-First Iceberg Rule** (Body Goals, visual Muscle Map, smart gear-aware swaps, and 20-Minute Rescue Mode on the surface; exact bone-lever math tucked inside an optional Science drawer) and passes the Three-Question Gate, Swap Test, and No-AI-Tells audit.

### 1. SEO & Open Graph Meta Content (`/blueprint`)
- **Page `<title>`:** `15-Second Body-Goal Blueprint | GymBro`
- **Meta `<description>`:** `Pick your body goal, training gear, and how squats feel to get a visual muscle map, weekly set targets, top 3 exercises, and a 20-minute busy-day backup plan. Free, runs in your browser.`
- **Open Graph Title (`1200×630` card):** `My Body-Goal Blueprint | GymBro`
- **Open Graph Description:** `Visual target muscle map, weekly set targets, smart exercise swaps, and a 20-minute Rescue workout matched to your gear and build.`

### 2. Above-the-Fold Header Copy
- **Top Utility Bar (Minimal chrome; zero distracting exit nav links):**
  - Left: `GymBro` wordmark + muted label `Free tool. Runs in your browser.`
  - *(Note: Keep the `cm | in` unit toggle tucked inside the collapsed "Enter exact proportions (optional)" drawer so first-time visitors see zero tape-measure friction above the fold.)*
- **Locked Headline (H1):**
  > **Get your muscle map and best exercises in 15 seconds.**
- **Locked Subheadline:**
  > Pick your body goal, choose your equipment, and tap how squats feel. See which muscles to prioritize, your weekly set targets, smart exercise swaps, and a 20-minute busy-day backup.

### 3. 3-Tap Input Panel Copy (`docs/ui-ux.md` 5/12 Sticky Panel / Mobile Top Column)
*All 3 controls live-update the Blueprint immediately with zero tape measure required.*

#### Tap 1 — Body Goal (`5` Single-Select Cards -> `BODY_GOAL_PROFILES`)
- **Section Label:** `1. Pick your body goal`
- **Helper Text:** `Sets your weekly muscle priorities and target sets.`
- **Cards:**
  - `v_taper_aesthetics`: **V-Taper & Lean Aesthetics** | `Wider shoulders, fuller lats, upper chest`
  - `balanced_hypertrophy`: **Full-Body Muscle Mass** | `Balanced muscle growth head to toe`
  - `body_recomp`: **Body Recomposition** | `Keep lean muscle on tighter weekly volume`
  - `glute_lower_focus`: **Glute & Lower-Body Sculpt** | `Glutes, quads, and hamstrings first`
  - `athletic_strength`: **Athletic Strength & Resilience** | `Peak force with joint-friendly volume`

#### Tap 2 — Where You Train (`3` Segmented Control -> `isExerciseAvailable()`)
- **Section Label:** `2. Where you train`
- **Segments:** `Full Gym` | `Dumbbells Only` | `Home Bodyweight`
- **Dynamic Helper Below Control:**
  - `full_gym`: `Uses barbells, machines, cables, and dumbbells.`
  - `dumbbells_only`: `Filters every recommendation and swap to dumbbells and a bench.`
  - `bodyweight_home`: `Zero equipment needed. Scales using real bodyweight load fractions.`

#### Tap 3 — 1-Tap Squat Feel Check (`anthropometryFromFeel()` — Zero Tape Measure)
- **Section Label:** `3. When you squat, what happens naturally?`
- **Helper Text:** `Replaces a tape measure. Helps match lower-body moves to your build.`
- **3 Relatable Chips:**
  - `forward_lean`: `Lean forward / feel glutes & back`
  - `balanced`: `Balanced`
  - `upright`: `Stay upright / feel quads`
- **Collapsed Science Mode Link (Directly Below Tap 3 — Closed by Default):**
  - Toggle Link: `Enter exact proportions (optional)`
  - Micro-note inside drawer: `Optional Science Mode. Measure in cm or in to compute exact 2D lever ratios.`
  - Unit Toggle inside drawer: `cm` | `in` (`aria-label="Measurement units"`)
  - Fields (`inputMode="decimal"`, visible labels above every input, example-only placeholders):
    - `Height` (`178` / `70`) — Error: `Enter a height between 140 and 220 cm (55 to 87 in).`
    - `Torso length` (`52` / `20.5`, hint: `Hip bone to top of shoulder`) — Error: `Enter a torso length between 35 and 75 cm (14 to 30 in).`
    - `Femur (thigh) length` (`42` / `16.5`, hint: `Hip bone to outer knee joint line`) — Error: `Enter a femur length between 30 and 65 cm (12 to 26 in).`
    - `Tibia (shin) length` (`40` / `15.5`, hint: `Outer knee joint line to outer ankle bone`) — Error: `Enter a tibia length between 28 and 60 cm (11 to 24 in).`
    - Optional fine-tune inside drawer: `Arm span` (`178` / `70`, defaults to height) + `Ankle mobility` quick chips (`Tight 30°` | `Average 38°` | `Mobile 44°`).
- **Mobile Jump Button (`< 1024px` only):**
  - `See My Blueprint`

### 4. Instant Blueprint Output Copy (Right 7/12 Stage / Mobile Result Stack)

#### Module A — Visual Front + Back Muscle Map (`body-highlighter`, MIT)
- **Card Eyebrow:** `Your weekly muscle roadmap`
- **Card Heading:** `My {GoalShortLabel} Blueprint` *(e.g., `My V-Taper Blueprint`, `My Full-Body Blueprint`, `My Body Recomp Blueprint`, `My Glute & Lower Blueprint`, `My Athletic Strength Blueprint`)*
- **Profile Pill:** `{EquipmentLabel} · {SquatFeelLabel}` *(e.g., `Full Gym · Forward-lean build`)*
- **Map Legend:** `Primary focus` (`#B4471A`) | `Supporting` (`#1F4FD1`)
- **Accessible `<title>` / Caption:** `Front and back target muscle map for {GoalLabel}. Updates live as you change goals.`

#### Module B — Weekly Muscle Target Bars (`BODY_GOAL_PROFILES`)
- **Heading:** `Weekly set targets`
- **Subline:** `Hard working sets per week (near 1 to 3 reps in reserve) for {GoalLabel}.`
- **Row Format (Tabular Mono):** `{MuscleName}` · `{targetWeeklySets} sets/wk`
  - *Example (`v_taper_aesthetics`):* `Side Delts · 14 sets/wk` (Primary), `Lats & Back · 14 sets/wk` (Primary), `Chest · 12 sets/wk` (Primary), `Arms · 10 sets/wk` (Primary), `Quads · 8 sets/wk`, `Glutes · 8 sets/wk`, `Hamstrings · 6 sets/wk`, `Calves · 6 sets/wk`.

#### Module C — Top 3 Highest-Impact Moves + Smart Swap Card (`evaluateMovementImpact()`)
- **Heading:** `Top 3 moves for your gear and build`
- **Subline:** `Ranked for {GoalLabel} using {EquipmentLabel}.`
- **Per-Move Card Elements:**
  - Rank & Exercise Name: `#1`, `#2`, `#3`
  - Match Badge: `{goalAlignmentScore}/100 match`
  - Home Bodyweight Tag *(shown only when `equipment === 'bodyweight_home'`)*: `{Math.round(bodyweightLoadFraction * 100)}% bodyweight load`
  - Plain-English Payoff: Renders goal-first summary (primary muscles targeted + why it fits their equipment; zero raw physics jargon on the surface).
  - Home Progression Line *(shown when `equipment === 'bodyweight_home'` and `progressionNext` exists)*: `Next step when reps feel easy: {progressionNext}`
- **Smart Swap Callout Card** *(rendered with `#B4471A` left border whenever `back_squat` or `conventional_deadlift` triggers `suggestedAlternative`)*:
  - Eyebrow: `Smart swap for your build`
  - Heading *(forward-lean squat match)*: `Swap flat Back Squats for better quad growth.`
  - Body *(plain English)*: `Your build naturally shifts flat squats onto your glutes and lower back. Use {suggestedAlternative} to put direct tension on your quads with less lower-back fatigue.`
  - Heading *(high-fatigue floor deadlift on V-Taper / Body Recomp)*: `Trade floor Deadlifts for cleaner recovery.`
  - Body: `Heavy floor deadlifts take a big recovery bite relative to your {GoalLabel} priorities. {suggestedAlternative}`

#### Module D — Streak Shield: 20-Minute Rescue Mode Preview (`buildRescueWorkoutPlan()`)
- **Eyebrow:** `Streak shield`
- **Status Pill:** `Saves your streak`
- **Heading:** `Your 20-Minute Rescue workout`
- **Subline:** `Short on time or slept under 6 hours? Run these 6 focused sets to hold your muscle and keep your weekly streak alive.`
- **3-Row Preview List (Filtered by `equipment`):**
  - `{ExerciseName}` · `2 sets · ~2 RIR` · `{TargetMuscle}`
  - *Example (`v_taper_aesthetics` + `bodyweight_home`):* `Pike Push-Up (Side Delts) · 2 sets`, `Inverted Row / Doorway Towel Row (Lats & Back) · 2 sets`, `Push-Up (Chest) · 2 sets`.

#### Module E — 1-Tap Share Bar & `1080×1350` Poster Card (`My [Goal] Blueprint`)
- **Primary Button:** `Download Blueprint Card (PNG)`
- **Secondary Button:** `Copy Plan` *(2-second confirmation state: `Copied to clipboard`)*
- **Share Micro-Prompt:** `Save to your camera roll for your next workout or send to a training partner.`
- **Copy-Paste Text Plan Template (Reddit / Discord / Group Chat):**
  ```text
  My {GoalLabel} Blueprint ({EquipmentLabel})
  Weekly targets: {PriorityMuscle1} {Sets1}/wk, {PriorityMuscle2} {Sets2}/wk, {PriorityMuscle3} {Sets3}/wk
  Top 3 moves: {Ex1} ({Score1}/100), {Ex2} ({Score2}/100), {Ex3} ({Score3}/100)
  20-Min Rescue backup: {Rescue1}, {Rescue2}, {Rescue3} (2 sets each)
  Build yours in 15 seconds (free, runs in browser): <LIVE_URL>/blueprint?utm_source=card_share&utm_medium=text
  ```
- **Exported `1080×1350` PNG Poster Card Elements:**
  - Header: `GymBro` wordmark + `My {GoalShortLabel} Blueprint` + `{EquipmentLabel}` chip
  - Hero Stage: MIT `body-highlighter` Front + Back Muscle Map (`#B4471A` Primary / `#1F4FD1` Supporting)
  - Lower Band: Top 4 Weekly Set Targets + Top 3 Moves + 20-Min Rescue Strip (`Saves your streak`)
  - Footer Watermark: `<LIVE_URL>/blueprint` + mandatory micro-disclaimer: `General wellness and biomechanical load estimate for training optimization only. Not medical advice or a medical device.`

### 5. Founding Beta Waitlist CTA Copy (Locked Pricing from `docs/product.md`)
- **Eyebrow:** `Founding Beta (100 seats)`
- **Heading:** `Save your blueprint to the 5-second workout notepad.`
- **Body:**
  > Type sets like Apple Notes (`incline db 26kg x 10 @8` or `pushup x 18 @8`) in under 5 seconds. GymBro fills your weekly muscle bars automatically, suggests next-set loads, watches joint load balance in the background, and triggers 20-Minute Rescue Mode on hectic days.
  >
  > Waitlist members get a 14-day full Pro trial in Closed Alpha and first claim on 100 Founding Member seats ($29/yr locked or $49 lifetime, compared to $69/yr Pro).
- **Form Copy (`cro/references/form.md`):**
  - Visible Label: `Email address`
  - Placeholder: `you@example.com` (`type="email"`, `inputMode="email"`, `autoComplete="email"`)
  - Primary CTA Button: `Save My Blueprint & Join Beta`
  - Trust Line Below Button: `No credit card required. One invite email when your spot opens, unsubscribe anytime.`
  - Inline Validation Error: `Enter a valid email address (for example, alex@gmail.com).`
  - Submitting State: `Saving your blueprint...`
  - Network Error State *(preserves typed email)*: `Could not save right now. Your email is still in the box; try again in a moment.`
- **Post-Submit Confirmation + Optional Progressive Profiling:**
  - Heading: `Your blueprint is saved. You are on the beta list.`
  - Body: `We saved your {GoalLabel} and {EquipmentLabel} settings. Watch your inbox for your Closed Alpha invite.`
  - Optional 1-Tap Chip Prompt *(fires `waitlist_tracker_selected`)*: `Optional: what do you log workouts with today? (Helps us prioritize 1-click CSV import)`
  - Chips: `Strong` | `Hevy` | `Apple Notes / Sheets` | `RP Hypertrophy` | `Other / None`
  - Chip Saved Confirmation: `Got it. Saved to your invite profile.`

### 6. Collapsible "Joint Care & Science Details" Drawer + Mandatory Non-Medical Disclaimer
- **Accordion Toggle (Closed by Default — Iceberg Rule):** `Joint care & science details (optional)`
- **Accordion Body:**
  - Displays the computed 2D sagittal lever metrics (`Hip:Knee moment ratio`, `Est. parallel trunk lean`, `Stance & bar match`, `Deadlift / hinge leverage`) and an optional pure-geometry squat lever diagram from `getSquatPose()`.
  - **Engine-Verified Reference Numbers (QA & Science Mode):**
    - `178 cm`, torso `48 cm`, femur `47 cm`, tibia `38 cm`, ankle `32°` (`analyzeAnthropometry()`): `Hip:Knee 1.57x`, `Trunk lean 38.3°`, `Wide stance · Low bar`, `Sumo`.
    - `anthropometryFromFeel('forward_lean', 175)`: torso `47.3 cm`, femur `48.1 cm`, tibia `37.6 cm`, ankle `32°` -> classifies as Hip-Dominant build (`trunk/thigh 0.98`, `thigh/shank 1.28`) and triggers the quad Smart Swap automatically.
  - **Reference Citation Note:**
    > Under the hood, GymBro scores movements using a 2D static-equilibrium squat and hinge model grounded in Demers et al. (2018, PMC6033510), Kristiansen et al. (2021, PMC8392107), Murawa et al. (2020, PMC7289144), and von Arx et al. (2021, PMC8599159).
- **Full Page Footer Non-Medical Disclaimer (Always Visible — Verbatim SaMD Guardrail):**
  > *GymBro is a general wellness and biomechanical load-estimation tool for training optimization—not a medical device. Outputs are mathematical estimates based on published exercise science and do not constitute medical advice, diagnosis, treatment, or injury prevention. If you experience pain or suspect an injury, consult a qualified healthcare professional.*
- **Exported PNG Card Micro-Disclaimer (Baked into `1080×1350` Footer):**
  > *General wellness and biomechanical load estimate for training optimization only. Not medical advice or a medical device.*

### 7. Headline & CTA Alternatives (For Reference & Post-Launch Testing)
- **Headline Alternatives:**
  - **Option A (Locked):** `Get your muscle map and best exercises in 15 seconds.` — *Goal-first, zero jargon, concrete timeframe, fits gym, dumbbell, and bodyweight visitors.*
  - **Option B (Consistency-First Variant):** `Map your body goal and get a 20-minute busy-day backup in 15 seconds.` — *Strong message match for `r/bodyweightfitness` and busy-professional traffic.*
  - **Option C (Swap-First Variant):** `Find the highest-impact exercises for your body goal and gear.` — *Highlights Pillar 0 + equipment filtering directly; test if gym-lifter traffic dominates.*
- **Waitlist CTA Alternatives:**
  - **Option A (Locked):** `Save My Blueprint & Join Beta` — *Uses endowment effect tied directly to the visual Blueprint they just built.*
  - **Option B (Price-Anchor Variant):** `Claim a Founding Beta Spot ($29/yr)` — *Tests leading with the 100-seat Founding anchor against `$69/yr` Pro.*
  - **Option C (Utility-First Variant):** `Email Me My Blueprint + Beta Invite` — *Lower perceived commitment for cold Reddit readers.*

### 8. CRO Checklist & Post-Launch Experiments (`cro` + `form.md`)
- **Quick Wins (Ship in Sprint 2 Step 2.4):**
  1. **Pre-populated live Blueprint on load** (`V-Taper & Lean Aesthetics` + `Full Gym` + `Balanced`) so visitors see the MIT Muscle Map, set bars, and 20-Min Rescue card in `< 2 s` before tapping anything.
  2. **Zero exit navigation** on `/blueprint` and `/calculator` (301/redirect `/calculator` -> `/blueprint` preserving `utm_*` query params).
  3. **3-tap instant updates with zero tape measure** on the default path; keep exact `cm/in` proportion inputs collapsed inside `"Enter exact proportions (optional)"`.
  4. **Silent context attachment on waitlist submit** (`bodyGoal`, `equipment`, `squatFeel`, `usedExactProportions`, `utm_*`) so the waitlist form stays a single visible `email` field.
  5. **Mobile tap ergonomics:** `44px+` touch targets on all goal cards, equipment tabs, and feel chips; `inputMode="email"` on waitlist; sticky or clear `See My Blueprint` jump button on `< 1024px`.
- **Post-Launch A/B Test Queue (Run in Weeks 3–4 after `100+` runs):**
  1. *Default Goal Pre-Selection:* `V-Taper & Lean Aesthetics` vs. `Full-Body Muscle Mass` (measure tap interaction rate & `card_downloaded_png`).
  2. *Waitlist CTA:* `Save My Blueprint & Join Beta` vs. `Claim a Founding Beta Spot ($29/yr)` (measure `waitlist_submitted` CVR).
  3. *Share Trigger Copy:* `Download Blueprint Card (PNG)` + `Copy Plan` placement directly under Muscle Map vs. under Rescue Mode (measure viral share rate `s`).

---

## Part 7: First 3 Launch-Ready Organic Reddit Breakdowns (`social` — Step 2.5 Drafts)

> **Publishing Status:** **Drafted & Launch-Ready (Do NOT publish until `/blueprint` is deployed live).** Replace every `<LIVE_URL>` placeholder with the live production domain (e.g., `https://gymbro.app`) before posting.
>
> **Posting Rules (Zero-Spam, Mod-Safe):**
> - Check each subreddit's weekly/standalone self-promotion rules first; send a short modmail before posting to strict subs (`r/weightroom`, `r/Fitness`).
> - Space the 3 posts across **5–7 days** (e.g., Post 1 Tue, Post 2 Thu, Post 3 Sun) so you can reply thoroughly to every comment in the first 2 hours.
> - Keep the source-specific `utm_campaign` tags intact so Neon Postgres logs exact calculator runs and waitlist CVR by subreddit.

---

### Post 1 — V-Taper Weekly Effective Sets Across Gym, Dumbbells, and Home
- **Primary Subreddit:** `r/naturalbodybuilding` *(Backup: `r/Fitness`)*
- **Target Persona:** Aesthetic/hypertrophy gym & home lifters running generic splits
- **Tracking Link:** `<LIVE_URL>/blueprint?utm_source=reddit&utm_campaign=nattybb_vtaper`

**Title:**
> Weekly effective set targets for a V-Taper (and how to hit them with a full gym, dumbbells, or zero equipment)

**Body (Copy-Paste Ready):**
```markdown
Most people chasing a V-taper run a standard balanced PPL or Upper/Lower split: 12 to 14 hard sets of quads, 12 sets of chest, heavy floor deadlifts, and maybe 6 rushed sets of lateral raises at the end of push day. Six months later their legs and lower back are cooked, their waist feels thick from systemic fatigue, and their side delts and lats barely moved.

If shoulder width, lat sweep, and upper chest are the actual goal, your weekly recovery budget has to tilt toward them on purpose. Here is the weekly effective-set breakdown (hard sets finished around 1 to 3 reps in reserve) I use when mapping a V-taper block:

**Priority muscles (50 sets/wk total):**
- Side Delts: 14 sets/wk
- Lats & Upper Back: 14 sets/wk
- Chest (upper-biased): 12 sets/wk
- Arms (biceps/triceps): 10 sets/wk

**Maintenance / balanced lower body (28 sets/wk total):**
- Quads: 8 sets/wk
- Glutes: 8 sets/wk
- Hamstrings: 6 sets/wk
- Calves: 6 sets/wk

Keeping quads and glutes at 8 sets and hamstrings at 6 sets still maintains or slowly grows your lower body while freeing up systemic recovery for 14 hard sets on lats and side delts. One trap to watch is keeping heavy conventional deadlifts in a V-taper block. Floor deadlifts carry a high lower-back and systemic fatigue cost relative to upper-back hypertrophy compared to RDLs, pull-ups, or chest-supported rows.

Another common snag is assuming you need a full cable stack to run those numbers. Here is how the core swaps map across three setups:

| Muscle Priority | Full Gym | Dumbbells Only | Zero-Equipment Home |
| :--- | :--- | :--- | :--- |
| **Side Delts (14/wk)** | Cable or DB Lateral Raise | DB Lateral Raise + Standing OHP | Pike Push-Up (~75% BW load; elevate feet to progress) |
| **Lats & Back (14/wk)** | Pull-Up / Lat Pulldown / Chest-Supported Row | Pull-Up / DB Row | Inverted Row or Doorway Towel Row (~65% BW load) |
| **Chest (12/wk)** | Incline DB or Barbell Press | Incline DB Press | Push-Up (~64% BW load; progress to decline or backpack) |
| **Quads (8/wk)** | Safety-Bar Squat, Hack Squat, or Leg Extension | Heel-Elevated DB Bulgarian Split Squat | Heel-Elevated Bulgarian Split Squat (~85% BW load) |
| **Posterior Chain (6-8/wk)** | Romanian Deadlift (RDL) | DB RDL + DB Hip Thrust | Nordic Hamstring Lowering (~85% BW) + SL Glute Bridge (~70% BW) |

Two practical notes if you train at home with bodyweight: once standard push-ups or inverted rows pass 18 to 20 clean reps near failure, shift leverage (feet elevated, 3-second lowering, or a 5 to 10 kg backpack) so the set stays in an effective mechanical-tension range instead of turning into cardio.

I built a small free browser tool that turns 5 body goals (V-Taper, Full-Body Mass, Recomp, Glute/Lower, Athletic Strength) into a visual front/back muscle map, weekly set targets, equipment-filtered swaps, and a 20-minute busy-day backup. Runs client-side with no login: <LIVE_URL>/blueprint?utm_source=reddit&utm_campaign=nattybb_vtaper

For anyone who has run a shoulder- and lat-priority block recently, where did your weekly side delt volume cap out before recovery or shoulder comfort pushed back?
```

---

### Post 2 — Beating the Week-3 Consistency Drop-Off With a 20-Minute Rescue Session
- **Primary Subreddit:** `r/bodyweightfitness` *(Backup: `r/homegym`)*
- **Target Persona:** Busy home/bodyweight lifters & working professionals
- **Tracking Link:** `<LIVE_URL>/blueprint?utm_source=reddit&utm_campaign=bwf_rescue_mode`

**Title:**
> How a 20-minute Minimum Effective Dose "Rescue Session" stops the Week-3 consistency drop-off (with bodyweight load fractions)

**Body (Copy-Paste Ready):**
```markdown
Most home workout routines fail in Week 3 for a boring reason. You get 5 hours of sleep, finish work at 6:30 PM, look at a 60-minute full-body session on your calendar, and skip it. Skip two sessions in a row and the all-or-nothing mindset kicks in until next month.

Two pieces of exercise science make a much better fallback than skipping completely:

1. **Sleep loss hits evening sessions harder.** Craven et al. (2022) ran a meta-analysis on acute sleep loss and found strength endurance drops more sharply in afternoon and evening sessions after short sleep (under 6 hours). Trying to grind a normal high-volume session on 5 hours of sleep at 7 PM usually produces sloppy reps and deep fatigue.
2. **Muscle retention needs far less volume than peak growth.** Two focused working sets per priority muscle group at around 2 reps in reserve (6 total working sets) takes about 20 minutes and keeps your weekly streak alive. Setting a forgiving floor of at least 2 logged sessions per week keeps the habit intact through travel or deadline weeks.

When time drops under 25 minutes or sleep is rough, I switch to a **20-Minute Rescue Session**: pick the top 3 priority muscles that are furthest behind on your weekly set targets and run 2 hard sets each (90 to 120 seconds rest).

If you train at home with zero equipment, the trick is picking movements with high biomechanical load fractions (percentage of your body mass acting as resistance) rather than doing random high-rep burpees:

- **Quads / Legs:** Bulgarian Split Squat (~85% BW load on the working leg). Progress by elevating your front heel, slowing the lowering phase to 3 seconds, or wearing a 5 to 10 kg backpack.
- **Shoulders:** Pike Push-Up (~75% BW load). Progress by elevating your feet on a chair or adding a pause near the floor.
- **Lats / Upper Back:** Inverted Row under a sturdy table or Doorway Towel Row (~65% BW load). Progress by elevating your feet, pausing 2 seconds at the chest, or moving to Pull-Ups (100% BW).
- **Chest:** Push-Up (~64% BW load). Progress to feet-elevated decline push-ups or a loaded backpack.
- **Posterior Chain:** Single-Leg Glute Bridge (~70% BW) or controlled Nordic Hamstring Lowering / Sliding Curl (~85% BW).

For example, a 20-minute upper-priority Rescue session on a hotel floor is just:
1. Pike Push-Up: 2 sets at ~2 RIR
2. Inverted / Towel Row: 2 sets at ~2 RIR
3. Push-Up (slow 3s lowering): 2 sets at ~2 RIR

One extra tip for home lifters: if your knees or calves feel beat up from jumping back into volume after a busy week, adding slow 3-second unilateral holds (like a single-leg wall sit or slow step-edge calf raise) gives tendons steady loading without needing gym machines. (General training guidance only, not medical advice; see a physio if you have actual joint pain.)

I put this Rescue Mode preview into a free 15-second browser blueprint tool. You pick your body goal, equipment (full gym, dumbbells, or zero-equipment home), and how squats feel, and it outputs your visual muscle map, weekly targets, top 3 moves, and exact 20-minute Rescue backup: <LIVE_URL>/blueprint?utm_source=reddit&utm_campaign=bwf_rescue_mode

What is your go-to 15-to-20-minute minimum workout at home when work or bad sleep blows up your normal schedule?
```

---

### Post 3 — Why Flat Back Squats Hammer Some Lifters' Lower Back Instead of Quads
- **Primary Subreddit:** `r/weightroom` *(Backup: `r/hypertrophy`)*
- **Target Persona:** Science-based gym lifters & Strong/Hevy/RP users
- **Tracking Link:** `<LIVE_URL>/blueprint?utm_source=reddit&utm_campaign=weightroom_squat_levers`

**Title:**
> Why flat back squats hammer some lifters' lower back instead of quads (2D lever math + practical swaps)

**Body (Copy-Paste Ready):**
```markdown
If you have ever watched two lifters of the exact same height squat to parallel and wondered why one stays bolt-upright with screaming quads while the other folds into a good morning, the answer sits in basic 2D static equilibrium.

To keep balance at parallel depth, the barbell has to stay vertically over midfoot. Three geometric constraints determine how much torque lands on your hips and lower back versus your knees:

1. **Forward knee travel** depends on tibia length and usable ankle dorsiflexion (`x_knee = L_tibia * sin(ankle_angle)`).
2. **Effective sagittal femur length** depends on femur length foreshortened by stance abduction (`L_femur_eff = L_femur * cos(stance_angle)`). Demers et al. (2018, PMC6033510) showed that higher thigh-to-shank and lower trunk-to-thigh ratios raise ankle and knee ROM demands, which is why wider stances help long-femur lifters hit depth.
3. **Trunk lean** is whatever angle keeps the bar over midfoot once your hips sit back behind the knee (`hip_moment_arm = L_femur_eff - knee_moment_arm`).

Here is what that math looks like for two 178 cm lifters squatting to parallel in a medium-stance (`22 deg`) high-bar squat:

- **Long-femur / tighter-ankle build** (torso 48 cm, femur 47 cm, tibia 38 cm, ankle 32 deg): knee moment arm is 15.1 cm while hip moment arm is 28.4 cm. That gives a **1.88x Hip:Knee moment ratio** and roughly **40 deg of forward trunk lean**. Opening to a wide stance (`34 deg`) foreshortens the femur (`cos 34 deg`) and pairs cleanly with low-bar placement, cutting the ratio to **1.57x** (~38.3 deg trunk lean).
- **Long-torso / mobile-ankle build** (torso 58 cm, femur 38 cm, tibia 41 cm, ankle 42 deg): knee moment arm is 22.4 cm while hip moment arm is 12.8 cm. That gives a **0.57x Hip:Knee moment ratio** and roughly **14 deg of trunk lean**.

Same height, same parallel depth, over a 3x difference in Hip:Knee torque distribution.

Kristiansen et al. (2021, PMC8392107) and Murawa et al. (2020, PMC7289144) line up with what lifters feel under the bar: low-bar shifts load toward the hips and raises max weight moved, while safety-bar or front-loaded squats shift the center of mass forward, keep the torso upright, and raise knee extensor demand.

**Practical swaps based on your goal:**
- **Powerlifting / max squat load:** Lean into your leverage. Long-femur lifters usually move more weight with a wider stance and low-bar placement.
- **Quad hypertrophy (Full Gym):** If flat back squats cook your lower back before your quads hit failure, swap or supplement with Safety-Bar Squats, Front Squats, Heel-Elevated High-Bar Squats, Hack Squats, or Leg Extensions.
- **Quad hypertrophy (Dumbbells Only):** Heel-Elevated Dumbbell Bulgarian Split Squats remove the axial spinal bottleneck while loading the quad through deep knee flexion.
- **Quad hypertrophy (Home Bodyweight):** Heel-Elevated Unilateral Split Squats (~85% BW on the working leg) or Single-Leg Wall Sits.

I wired this 2D static-equilibrium model into a free zero-login browser tool. The main view takes 15 seconds using a quick squat-feel selector to output a target muscle map, weekly set targets, and gear-filtered swaps. If you want the exact math, expand the **"Enter exact proportions (optional)"** drawer (height, torso, femur, tibia, arm span, ankle angle) and the **"Joint care & science details"** section to see your computed Hip:Knee ratio, trunk lean, and squat/deadlift setup: <LIVE_URL>/blueprint?utm_source=reddit&utm_campaign=weightroom_squat_levers

(Quick disclaimer: this is a 2D biomechanical load estimate for training optimization, not a clinical gait lab or medical advice.)

If you run your proportions, or already know your femur-to-torso build, how closely does the 2D model match the squat variation that actually grows your quads?
```

---

## Target Channels (Locked in Sprint 1, Step 1.4 — Expanded Goal-First Subreddits)
- [x] **Channel 1 (Locked):** Science-based, body-goal & home lifting Reddit communities (`r/naturalbodybuilding`, `r/bodyweightfitness`, `r/weightroom`, `r/hypertrophy`, `r/homegym`, `r/Fitness`, plus `r/gainit` / `r/loseit` for body-recomp follow-ups)
- [x] **Channel 2 (Locked):** Shareable Blueprint Poster Card viral loop (Zero-login `/blueprint` → `1080×1350` PNG Muscle Map Poster & Copy Plan → Dark Social / Discords / Reddit Replies → New Runs)
- [x] **Deferred until Month 3+:** X (Twitter), YouTube Shorts / TikTok, Coach Collaboration Loop (Week 8/Month 3), Referral Loop

## Active Funnel Assets Checklist
- [x] `.agents/product-marketing.md` (Sprint 1, Step 1.2)
- [x] Top-2 Channel & Growth Loop Plan in `docs/marketing.md` (Sprint 1, Step 1.4 — `acquisition-channel-advisor`, `growth-loops`)
- [x] Calculator / Blueprint funnel spec in `docs/marketing.md` (Sprint 2, Step 2.1 — `free-tools`)
- [x] Goal-First `/blueprint` landing copy, Poster Card copy & CRO spec in `docs/marketing.md` (Sprint 2, Step 2.3 — `copywriting`, `cro`)
- [ ] First 3 organic Reddit breakdown posts (Sprint 2, Step 2.5 — `social`; **Drafted in Part 7** — publish once `/blueprint` is live)
- [ ] 3-email Closed Alpha sequence (Sprint 4, Step 3.5 — `emails`)
- [ ] 7-day Founding Member Launch playbook (Sprint 6, Step 4.3 — `launch`)
