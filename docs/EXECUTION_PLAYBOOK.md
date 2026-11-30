# GymBro Founder's Execution Playbook (Beginner-Friendly Edition)
### Click-by-Click Guide: From Biomedical Engineering Engine to Paying Customers in 8 Weeks

> **Zero-Guesswork Promise:** You do **not** need prior Scrum, startup, or AI-workflow experience to follow this book. Every single step tells you **which exact thread to click**, **what exact prompt to paste**, **what file should appear**, and **which thread to open next**.

> **North Star Product Guardrail (Never Lose the Main Function):** Every feature in every sprint must serve **three core user outcomes** across **Full Gym, Dumbbells-Only, and Zero-Equipment Home Workouts**:
> 1. **Achieving their specific body goal** (weekly target muscle stimulus)
> 2. **Knowing which movements actually build that physique for their bone levers & equipment** (`pillar0_goals_consistency.ts` + `pillar3_anthropometry.ts` — supports bodyweight load fractions like `pushup x 18 @8` & unilateral home progressions!)
> 3. **Staying consistent for 12+ weeks** (visible weekly progress bars + automatic 20-min **"Rescue Mode"** on low-sleep/busy/travel days + silent tendon protection including zero-machine unilateral isometric holds)
>
> All BME math (RIR calibration, tendon EMAs, inverse-statics levers, sleep/HRV scaling) runs **silently under the hood** to deliver those three outcomes.

---

## Chapter 0: Beginner's Quick-Start (Read This First — 2 Minutes)

### 1. Why Do We Use 4 Separate Threads?
Imagine running a tiny startup with 4 specialists sitting at 4 desks:
- If you put Product strategy, Marketing copy, UI design, and TypeScript code into **one giant chat**, the AI gets confused and mixes tones (e.g., writing marketing headlines like a robot or over-engineering code).
- Instead, you have **4 clean rooms (threads)**. Each thread stays focused on **one job**.

### 2. How Do the 4 Threads Stay in Sync? (The "Shared Notebook" Rule)
Separate Antigravity threads **cannot read each other's chat messages**—**they ONLY share files saved inside your `gymbro` folder!**
That is why every prompt in this playbook tells the thread to **read** and **save** into these shared files:
- `.agents/product-marketing.md` — Master positioning & customer voice (created in Step 1.2)
- `docs/product.md` — Body goals, pricing tiers, non-medical rules, KPIs
- `docs/marketing.md` — Free calculator spec, channels, launch copy & emails
- `docs/ui-ux.md` — Colors, fonts, notepad layout, Google Stitch project IDs
- `docs/architecture.md` & `src/` — Code, BME engine, Vite + React + Hono PWA, checkout

**Beginner Golden Rule:** Never switch threads until the current thread finishes writing/saving its output file!

### 3. Your 4 Live Threads (Bookmark / Click Right Here)

| Thread (Click to Open) | What Happens Here | Tools / Skills Active Here |
| :--- | :--- | :--- |
| **[GymBro — Product](conversation://41054880-3460-4704-9d96-256b9f27addb)** | Positioning, pricing, paywalls, KPIs, non-medical safety | `product-marketing`, `pricing`, `paywalls`, `metrics-dashboard`, `growth-loops`, `acquisition-channel-advisor` |
| **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)** | Free calculator funnel, landing copy, CRO, emails, Reddit/X/TikTok launch | `free-tools`, `copywriting`, `cro`, `emails`, `social`, `launch` |
| **[GymBro — UI/UX](conversation://292623e2-fd99-4628-b2a4-51b29635df5c)** | Visual design in **Google Stitch**, design tokens, 2D SVG lever diagrams, onboarding flow | **Google Stitch MCP**, `ui-ux-pro-max`, `d3-viz`, `onboarding` *(+ Mobbin if installed)* |
| **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)** | GitHub, Vite + React + Hono PWA on Cloudflare Workers, wiring `src/engine/`, Neon Postgres + Better Auth, Lemon Squeezy checkout, tests | `ponytail*`, `vercel-react-best-practices`, `d3-viz`, `caveman` *(optional)* |

---

## Chapter 1: Methodology — "Stage-Gate Scrum" Explained Simply

- **Waterfall** = plan everything for months, launch once at the end *(risky—what if nobody wants to pay?)*.
- **Scrum** = work in short 1-week "sprints" so you ship something real every Friday.
- **Stage-Gate Scrum (What We Use):** **8 short 1-week sprints** divided by **4 commercial checkpoints ("Gates")**. You do **not** pass a Gate until real-world proof is done!

```mermaid
flowchart LR
    G1["GATE 1 (Wk 1)\nGitHub + Positioning\n+ Pricing Locked"] --> G2["GATE 2 (Wk 2)\nFree 2D Lever Tool\nLive + Waitlist Open"]
    G2 --> G3["GATE 3 (Wk 3-4)\nNotepad MVP + Auth\n+ 20 Alpha Lifters"]
    G3 --> G4["GATE 4 (Wk 5-8)\nCheckout Live +\nFirst Paying Users"]
```

### Your Weekly Solo-Founder Rhythm (~30 min/week of management)
- **Monday (5 min):** Check your current Sprint below and see which 2–3 steps are due this week.
- **Tue–Thu (Execute):** Open **one thread at a time**, paste the exact prompt, verify the saved file, then hand off to the next thread.
- **Friday (15 min — "Ship & Save"):**
  1. Open **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)** and say: *"Run `npm test`, run `ponytail-review`, and commit + push this week's work to GitHub."*
  2. Open **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)** and share 1 screenshot or short build-in-public post.

---

## Chapter 2: Step-by-Step 8-Week Execution Guide (Thread by Thread)

<!-- ORCHESTRATOR_STATUS_START -->
> **LIVE ORCHESTRATOR STATUS — 58% (14/24 Complete) • Synced 30/11/2026, 10.48.09**
> - 📍 **Where We Are:** Gate 2: 15-Sec Body-Goal Blueprint & Waitlist
> - 🎯 **Where We're Heading:** Gate 3: 5-Sec Notepad MVP & Closed Alpha
> - 👉 **READY NOW (Marketing):** Step 2.5: Post first 3 Goal-First Reddit breakdowns
> - 👉 **READY NOW (Code):** Step 3.2: Build /app 5-Sec Notepad wired to GymBroEngine
> - ⏭️ **Up Next (Code):** 3.3 Neon + Auth *(waiting on 3.2 Build /app)*
> - ⏭️ **Up Next (Code):** 3.4 Audit *(waiting on 3.3 Neon + Auth)*
> - ⏭️ **Up Next (Marketing):** 3.5 20 Alphas *(waiting on 3.4 Audit, 2.5 Reddit Launch)*
<!-- ORCHESTRATOR_STATUS_END -->

---

### STAGE-GATE 1: Foundation, Positioning & Pricing (Week 1 — Sprint 1)
**Goal of Week 1:** Back up your repo on GitHub, lock who buys GymBro, lock pricing, and pick your 2 marketing channels. *(4/4 Done — Gate 1 Complete! ✅)*

---

#### ✅ Step 1.1 — Connect GitHub & Push Your Work *(DONE — `wahyu-dermawan/gymbro.git`)*
- **1. Open Thread:** **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)**
- **2. Before Pasting:** Go to https://github.com/new, create an **empty** repo named `gymbro` (leave README/.gitignore unchecked), and copy its URL (`https://github.com/<your-username>/gymbro.git`).
- **3. Copy-Paste Prompt:**
  > *"Connect this repo to `https://github.com/<your-username>/gymbro.git`, run `npm test` to confirm everything passes, commit all our docs, Pillar 0 engine updates, and `.agents/skills/`, and push `main`."*
- **4. Done When:** You refresh your GitHub repo page in your browser and see `src/`, `docs/`, and `.agents/` online.
- **5. Next Move:** Click **[GymBro — Product](conversation://41054880-3460-4704-9d96-256b9f27addb)** for Step 1.2!

---

#### ✅ Step 1.2 — Create Your Master Positioning Brain (`.agents/product-marketing.md`) *(DONE)*
- **1. Open Thread:** **[GymBro — Product](conversation://41054880-3460-4704-9d96-256b9f27addb)**
- **2. Mode Check:** Keep `caveman` **OFF** (normal clear English).
- **3. Copy-Paste Prompt:**
  > *"Read `docs/product.md` and `src/engine/pillar0_goals_consistency.ts`. Use the `product-marketing` skill to create `.agents/product-marketing.md` for GymBro. Anchor it around our core promise: achieving a specific body goal—at the gym OR at home with zero machines (`full_gym | dumbbells_only | bodyweight_home`)—matching movements to the user's bone structure (`pillar0` + `pillar3`), and staying consistent via weekly progress bars + 20-min Rescue Mode, backed silently by our BME engine. Include ICP (science-based gym lifters, busy home/bodyweight lifters, injury-conscious professionals, and coaches), competitors (Strong, Hevy, RP, Freeletics), brand voice, and non-medical wellness disclaimers."*
- **4. Done When:** File `.agents/product-marketing.md` is created and reads cleanly (this file powers all future marketing skills automatically!).
- **5. Next Move:** Stay in **[GymBro — Product](conversation://41054880-3460-4704-9d96-256b9f27addb)** for Step 1.3.

---

#### ✅ Step 1.3 — Lock Pricing Tiers & Founding Member Offer *(DONE — locked in `docs/product.md`)*
- **1. Open Thread:** **[GymBro — Product](conversation://41054880-3460-4704-9d96-256b9f27addb)**
- **2. Copy-Paste Prompt:**
  > *"Read `.agents/product-marketing.md` and `docs/product.md`. Use the `pricing` skill to finalize our exact Free tier, Founding Member launch offer (capped at 100 seats), GymBro Pro monthly/annual pricing, and Month-3 Coach tier. Make sure Free stays genuinely useful while Pro feels like a no-brainer upgrade. Update `docs/product.md` with the final pricing table."*
- **3. Done When:** `docs/product.md` has your final locked prices and Free vs. Pro feature split.
- **4. Next Move:** Switch to **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)** for Step 1.4!

---

#### ✅ Step 1.4 — Pick Your Top 2 Acquisition Channels & Viral Loop *(DONE — Reddit + 2D Card Viral Loop)*
- **1. Open Thread:** **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)**
- **2. Mode Check:** Keep `caveman` **OFF**.
- **3. Copy-Paste Prompt:**
  > *"Read `.agents/product-marketing.md` and `docs/marketing.md`. Use `acquisition-channel-advisor` and `growth-loops` to choose ONLY our top 2 zero-budget growth channels for the next 8 weeks (evaluating science-based lifting communities on Reddit/X/YouTube + our shareable 2D Biomechanics Card viral loop). Save the channel & loop plan into `docs/marketing.md`."*
- **4. Done When:** `docs/marketing.md` lists your exact 2 chosen channels (ignore every other channel until Month 3!).

> **GATE 1 CHECKPOINT (End of Week 1):** GitHub live ✅ | `.agents/product-marketing.md` saved ✅ | Pricing locked in `docs/product.md` ✅ | 2 channels locked in `docs/marketing.md` ✅

---

### STAGE-GATE 2: Ship the 15-Sec Body-Goal Blueprint & Waitlist (Week 2 — Sprint 2)
**Goal of Week 2:** Launch a free, zero-login **15-Second Body-Goal Blueprint (`/blueprint`, with `/calculator` redirect)** on a live public URL so everyday gym & home lifters get their target muscle map, weekly set roadmap, smart exercise swaps, and 20-Min Rescue preview (zero tape measure!) and join your waitlist *before* you build the full tracker!

---

#### ✅ Step 2.1 — Spec the Free Viral Blueprint Funnel *(DONE — saved & Goal-First updated in `docs/marketing.md`)*
- **1. Open Thread:** **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)**
- **2. Summary:** 3-tap 15-second funnel (Body Goal -> Equipment -> 1-tap Squat Feel via `anthropometryFromFeel()`, optional exact proportions tucked in Advanced) -> Visual Muscle Map + Weekly Targets + Top 3 Smart Swaps + Rescue Preview + Waitlist.

---

#### ✅ Step 2.2 — Design the Body-Goal Blueprint & Poster Card in Google Stitch *(DONE — Clean Workspace `projects/14395659820669152829`)*
- **1. Live Stitch Workspace:** https://stitch.withgoogle.com/projects/14395659820669152829 (`Swiss Athletic Blueprint` design system `assets/7c87df2a76e9426288a268b91564730f`).
- **2. Screens Locked in `docs/ui-ux.md`:** Mobile `/blueprint`, Desktop `/blueprint`, `1080×1350` Shareable "My V-Taper Blueprint" Poster Card, plus bonus Mobile `/app` 5-Second Workout Notepad screen.
- **3. Hard Visual Rule:** Uses MIT `body-highlighter` for human muscle maps — **never** hand-code anatomical SVG blobs!

---

#### ✅ Step 2.3 — Write High-Converting Landing & Waitlist Copy *(DONE — saved in `docs/marketing.md`; Goal-First tone synced)*
- **1. Open Thread:** **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)**
- **2. Optional Refresh Prompt (if you want fresh Goal-First headlines before launch):**
  > *"Read `.agents/product-marketing.md`, `docs/marketing.md`, and `docs/ui-ux.md`. Polish our `/blueprint` landing headlines, 1-tap Squat Feel labels, shareable Blueprint Card copy, non-medical disclaimer, and Founding Beta waitlist CTA using `copywriting` + `cro` so zero physics jargon leaks onto the surface."*

---

#### ✅ Step 2.4 — Build & Deploy the Vite + React + Hono PWA + Live `/blueprint` *(BUILT & VERIFIED — 21/21 Tests + Production Build Green; Ready for 1-Click Cloudflare Deploy!)*
- **1. Open Thread:** **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)**
- **2. Mode Tip:** You can type `/plan` first so it shows you the exact file plan before editing!
- **3. Copy-Paste Prompt:**
  > *"Read `docs/ui-ux.md`, `docs/marketing.md`, and `docs/architecture.md` (and inspect our clean Stitch screens in `projects/14395659820669152829` via Stitch MCP). Using `ponytail` and `vercel-react-best-practices`, scaffold a durable, zero-adapter **Vite + React + TypeScript + Tailwind PWA** paired with a **Hono** API on **Cloudflare Workers (`$0/mo`)**. Import `anthropometryFromFeel`, `analyzeAnthropometry`, `evaluateMovementImpact`, `BODY_GOAL_PROFILES`, and `isExerciseAvailable` directly from `src/engine/` (do NOT duplicate BME math). Build the live `/blueprint` page (with `/calculator` redirect) in our Swiss Athletic Blueprint theme: 3-tap 15-sec builder (Body Goal -> Equipment -> 1-tap Squat Feel, with optional exact cm link), MIT `body-highlighter` Front/Back Muscle Map (NEVER hand-code anatomical SVG blobs!), Weekly Muscle Targets, Top 3 Moves + Smart Swap, 20-Min Rescue Mode preview, `1080×1350` PNG card download, Copy Plan, and Zod-validated Hono waitlist email signup. Verify `npm test` and `npm run build` pass, then commit and push to GitHub."*
- **4. Deploy for \$0/month (Commercial-Safe — 5 min in browser):** Go to https://dash.cloudflare.com $\rightarrow$ **Workers & Pages $\rightarrow$ Create $\rightarrow$ Connect to Git** $\rightarrow$ select `gymbro` $\rightarrow$ deploy! Unlike Vercel Hobby, Cloudflare's free tier explicitly permits commercial apps and unlimited projects. Every `git push` now auto-deploys!
- **5. Bonus Free Money Move (5 min right after deploy):** Once `/blueprint` is live, apply for **Microsoft for Startups Founders Hub (\$1,000 free credits)** and (once you add a custom domain) **AWS Activate Founders (\$1,000 free credits)**.
- **6. Next Move:** Switch to **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)** for Step 2.5!

---

#### Step 2.5 — Publish Your First 3 Organic Distribution Posts
- **1. Open Thread:** **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)**
- **2. Copy-Paste Prompt:**
  > *"Read `.agents/product-marketing.md` and `docs/marketing.md`. Use the `social` skill to draft 3 genuinely helpful, relatable Goal-First Reddit posts (targeting `r/Fitness`, `r/naturalbodybuilding`, `r/bodyweightfitness`, `r/homegym`, and `r/weightroom`) covering (1) weekly muscle sets for a V-Taper at gym vs. home, (2) beating Week-3 burnout with a 20-min Rescue workout, and (3) why squats feel like lower-back day for some lifters—linking naturally to our live `/blueprint` URL."*
- **3. Done When:** You post them yourself and see your first real lifters generating blueprints and joining the waitlist!

> **GATE 2 CHECKPOINT (End of Week 2):** Live public URL deployed on Cloudflare (\$0/mo) ✅ | 50+ blueprints generated ✅ | First waitlist emails collected ✅

---

### STAGE-GATE 3: Core Notepad MVP & Closed Alpha (Weeks 3–4 — Sprints 3 & 4)
**Goal of Weeks 3–4:** Build the engaging **5-Second Workout Notepad (`/app`)** powered silently by all 5 pillars (`Pillar 0` through `Pillar 4`), add login + cloud save, and get **20–30 real lifters** logging workouts for a week.

---

#### ✅ Step 3.1 — Finalize Onboarding, Rescue Mode & Joint Care Drawer in Stitch *(DONE — Screens 5 & 6 Live in `projects/14395659820669152829`)*
- **1. Open Thread:** **[GymBro — UI/UX](conversation://292623e2-fd99-4628-b2a4-51b29635df5c)**
- **2. Copy-Paste Prompt:**
  > *"Read `docs/product.md` and `docs/ui-ux.md`. Using our clean Stitch project `projects/14395659820669152829` and design system `assets/7c87df2a76e9426288a268b91564730f` (our core Daily Notepad `/app` screen `e73eb507274b40cabbf698dfff740977` is already done!), use `onboarding` + `ui-ux-pro-max` + Stitch MCP to design the remaining 2 clean mobile screens: (1) 15-sec zero-tape-measure onboarding (Goal + Equipment + 1-tap Squat Feel) and (2) the 1-tap 20-Min Rescue Mode + collapsible 'Joint Care & Science Details' drawer (using MIT `body-highlighter` — zero hand-coded SVG blobs). Save screen IDs to `docs/ui-ux.md` and check off Sprint 3."*
- **3. Done When:** All core app screens look crisp on Stitch and are documented in `docs/ui-ux.md`.
- **4. Next Move:** Switch to **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)** for Step 3.2!

---

#### Step 3.2 — Build the 5-Second Workout Notepad App (`/app`) Wired to `GymBroEngine` (Week 3)
- **1. Open Thread:** **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)**
- **2. Copy-Paste Prompt:**
  > *"Read `docs/ui-ux.md` and `docs/architecture.md` (reference Stitch screen `e73eb507274b40cabbf698dfff740977`). Using `ponytail` and `vercel-react-best-practices`, build `/app` wired directly to `GymBroEngine` (`src/engine/index.ts`): (1) 15-sec zero-tape-measure onboarding (`anthropometryFromFeel`), (2) single-line notepad set input (`logNotepadLine`) with friendly plain-English next-set tip, (3) live MIT `body-highlighter` Weekly Muscle Map + filling Body-Goal Progress Bars + Streak badge, (4) 1-tap 'Busy or Low Sleep -> 20-Min Rescue Mode' card, and (5) collapsible 'Joint Care & Science Details (Optional)' drawer. Keep diffs minimal and verify `npm test` + `npm run build` pass."*
- **3. Done When:** Open `/app` on your own phone at the gym and log a full 45-minute workout with one thumb!
- **4. Next Move:** Stay in **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)** for Step 3.3 (Week 4).

---

#### Step 3.3 — Add Neon Postgres, Better Auth Login & Offline Queue (Week 4 — \$0/mo)
- **1. Open Thread:** **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)**
- **2. Before Pasting:** Create a free project at https://neon.tech (10 free projects, auto-wakes in ~300 ms, never hard-pauses after 7 days!) and put your `DATABASE_URL` in `.env.local` (never paste connection strings into chat!).
- **3. Copy-Paste Prompt:**
  > *"Use `ponytail` and `vercel-react-best-practices` to add Neon Postgres (via Drizzle ORM) + Better Auth (Google / magic link login) with tables for user profiles, logged sets, readiness entries, and waitlist signups, plus offline localStorage queuing so basement gyms or home users never lose a set. Update `docs/architecture.md` with the schema."*
- **4. Done When:** Logging out and signing in on another device restores your workout logs, e1RM, and weekly muscle progress.
- **5. Next Move:** Stay in **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)** for Step 3.4!

---

#### Step 3.4 — Pre-Alpha Security, Bug & Bloat Audit (Week 4)
- **1. Open Thread:** **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)**
- **2. Copy-Paste Prompt:**
  > *"Run `ponytail-audit` across the entire repo to catch bugs, missing input validation, auth/SQL security issues, slow paths, or dead bloat before we invite alpha testers. Then fix all high/medium issues and confirm `npm test` + `npm run build` pass."*
- **3. Done When:** Zero high/medium security or data-loss issues remain; pushed to GitHub / live on Cloudflare.
- **4. Next Move:** Run Step 3.5 in **[GymBro — Product](conversation://41054880-3460-4704-9d96-256b9f27addb)** and **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)**!

---

#### Step 3.5 — Set Up Alpha KPIs & Invite 20–30 Waitlist Lifters (Week 4)
- **1. Open Thread A:** **[GymBro — Product](conversation://41054880-3460-4704-9d96-256b9f27addb)**
  - **Copy-Paste Prompt:**
    > *"Use `metrics-dashboard` and `docs/product.md` to define the exact 5 alpha metrics we will watch over the next 14 days (onboarding completion %, 3+ sessions/wk retention, Rescue Mode usage, Movement Swap clicks, and Founding Member interest). Save to `docs/product.md`."*
- **2. Open Thread B:** **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)**
  - **Copy-Paste Prompt:**
    > *"Read `.agents/product-marketing.md`. Use `emails` to write a 3-email Closed Alpha sequence: (1) Personal invite + 60-sec onboarding link, (2) Day-3 check-in explaining RIR calibration & Rescue Mode, (3) Day-7 feedback ask + Founding Member teaser. Save to `docs/marketing.md`."*
- **3. Done When:** 20–30 waitlist lifters receive invites and start logging real workouts!

> **GATE 3 CHECKPOINT (End of Week 4):** 20+ alpha testers using `/app` ✅ | Zero data-loss bugs ✅ | At least 30%+ log 3+ sessions in Week 1 ✅

---

### STAGE-GATE 4: Monetization, Founding Launch & Scaling (Weeks 5–8 — Sprints 5–8)
**Goal of Weeks 5–8:** Turn on global payments, convert alpha & waitlist users into your first **20–50 paying Founding Members (\$900–\$2,500)**, and open your B2B2C Coach tier!

---

#### Step 4.1 — Design Contextual Pro Paywalls & Upgrade Moments (Week 5)
- **1. Open Thread:** **[GymBro — Product](conversation://41054880-3460-4704-9d96-256b9f27addb)** *(then polish visually in **[GymBro — UI/UX](conversation://292623e2-fd99-4628-b2a4-51b29635df5c)** via Stitch!)*
- **2. Copy-Paste Prompt:**
  > *"Read `.agents/product-marketing.md` and `docs/product.md`. Use `paywalls`, `cro`, and `copywriting` to design GymBro's non-annoying Pro upgrade moments—triggered ONLY after a user sees real value (e.g., tapping their full 5-site Muscle-Tendon Imbalance breakdown, enabling auto-Rescue Mode, or importing Strong/Hevy history). Save exact trigger rules and copy to `docs/product.md`."*
- **3. Done When:** Exact Free vs. Pro upgrade triggers and copy are saved in `docs/product.md`.
- **4. Next Move:** Switch to **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)** for Step 4.2!

---

#### Step 4.2 — Wire Lemon Squeezy / Paddle Checkout + Strong/Hevy CSV Importer (Week 5)
- **1. Open Thread:** **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)**
- **2. Before Pasting:** Create a **Lemon Squeezy** (https://lemonsqueezy.com) or **Paddle** account (both act as Merchant of Record—handling global cards, PayPal, Apple Pay, and international VAT/sales tax automatically, and paying out cleanly to Indonesia/global accounts). Create 2 products: `GymBro Founding Member` and `GymBro Pro`.
- **3. Copy-Paste Prompt:**
  > *"Read `docs/product.md` and `docs/architecture.md`. Using `ponytail` and `vercel-react-best-practices`: (1) integrate Lemon Squeezy checkout links + a cryptographically verified webhook endpoint updating `subscription_tier` in Neon Postgres, and (2) build a 1-click Strong / Hevy CSV importer that replays a user's past 12 weeks of workouts through `GymBroEngine` so their Muscle-Tendon Imbalance chart populates instantly on Day 1. Add unit tests for webhook signature verification and CSV parsing."*
- **4. Done When:** You complete a real \$1 test purchase, the webhook flips your test account to `pro`, and importing a sample Strong/Hevy CSV populates your Tendon Radar instantly!
- **5. Next Move:** Switch to **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)** for Step 4.3!

---

#### Step 4.3 — Execute Your 7-Day Founding Member Launch (Week 6)
- **1. Open Thread:** **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)**
- **2. Copy-Paste Prompt:**
  > *"Read `.agents/product-marketing.md` and `docs/product.md`. Use `launch`, `emails`, and `social` to create our 7-day Founding Member Launch playbook (capped at 100 seats at $29/yr or $49 lifetime): (1) 3-email launch sequence to our waitlist & alpha testers, (2) Product Hunt launch kit (tagline, gallery captions, maker comment), and (3) 3 case-study posts for Reddit/X/YouTube showing real GymBro biomechanics insights. Save to `docs/marketing.md`."*
- **3. Done When:** Founding Member launch goes live and your **first paying customers** check out!
- **4. Next Move:** Celebrate your first dollar of SaaS revenue 🎉—then run Step 4.4 in Week 7!

---

#### Step 4.4 — Weekly BME Retention Digest & Tech Debt Cleanup (Week 7)
- **1. Open Thread A:** **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)**
  - **Copy-Paste Prompt:**
    > *"Use `emails` and `.agents/product-marketing.md` to write our automated 'Weekly BME Training & Tendon Digest' email template (weekly Body-Goal %, streak status, biggest e1RM win, and any tendon imbalance alert). Save to `docs/marketing.md`."*
- **2. Open Thread B:** **[GymBro — Code](conversation://5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1)**
  - **Copy-Paste Prompt:**
    > *"Run `ponytail-debt` to list any shortcuts we deferred during launch, fix the top 3 bugs reported by Founding Members, and wire up the Weekly BME Digest email job (via Cloudflare Cron Trigger + Resend free tier)."*
- **3. Done When:** Paying users automatically receive their weekly progress & tendon health email every Sunday.

---

#### Step 4.5 — Launch Coach B2B2C Beta & Plan V2 (Week 8)
- **1. Open Thread:** **[GymBro — Product](conversation://41054880-3460-4704-9d96-256b9f27addb)** + **[GymBro — Marketing](conversation://e946cecf-6d50-4c87-ae35-871c72e0ddd5)**
- **2. Copy-Paste Prompt (in Product first, then Marketing):**
  > *"Read `docs/product.md` and our Founding Member feedback. Use `pricing`, `growth-loops`, and `copywriting` to craft a simple 1-page 'GymBro Coach Beta' offer ($39/mo for up to 20 clients: shareable client anthropometry links + weekly client tendon-risk summary) and a personalized outreach message for 20 independent online strength coaches & physiotherapists."*
- **3. Done When:** First 3–10 coaches are pitched/onboarded, and you use real paying-user feedback to prioritize V2 (Apple HealthKit / Garmin sync vs. OpenCap smartphone camera bar-velocity).

> **GATE 4 CHECKPOINT (End of Week 8):** Global checkout live ✅ | 20–50 paying Founding Members (\$900–\$2,500 initial revenue) ✅ | Weekly retention loop live ✅ | Coach B2B2C pipeline started ✅

---

## Chapter 3: Beginner's Cheat Sheet (Commands & Skills)

### Built-In Antigravity Slash Commands (Type directly in any thread)
| Command | Plain-English Meaning |
| :--- | :--- |
| `/plan` | *"Show me a step-by-step plan before changing any code."* |
| `/grill-me` | *"Interview me with tough questions to find blind spots in my idea."* |
| `/compact` | *"This thread is getting long—summarize it so we stay fast and sharp."* |
| `/learn` | *"Remember this fix/rule for future sessions."* |
| `/teamwork` | *"Split a big coding task across multiple helper agents."* |

### Quick Reference: All 23 Installed Skills (`.agents/skills/`)
- **Code Thread:** `ponytail` *(anti-bloat)*, `ponytail-review` *(diff check)*, `ponytail-audit` *(whole-repo audit)*, `ponytail-debt` *(shortcut list)*, `ponytail-gain` / `ponytail-help`, `vercel-react-best-practices` *(React performance)*, `caveman` *(terse token-saver — **Code only**, turn off with `"normal mode"` in Marketing/Product!)*.
- **UI/UX Thread:** `ui-ux-pro-max` *(palettes, fonts, UX rules)*, `d3-viz` *(2D SVG stick-figure & tendon charts)*, `onboarding` *(first-60s flows)* + **Google Stitch MCP** *(live AI screen generation)*.
- **Product Thread:** `product-marketing` *(master positioning doc)*, `pricing` *(tiers & Founding offer)*, `paywalls` *(in-app upgrade triggers)*, `metrics-dashboard` *(KPIs)*, `growth-loops` *(viral loops)*, `acquisition-channel-advisor` *(channel unit economics)*.
- **Marketing Thread:** `free-tools` *(viral calculator funnel)*, `copywriting` *(landing copy)*, `cro` *(conversion optimization)*, `emails` *(waitlist, alpha, launch, digest flows)*, `social` *(Reddit/X/TikTok)*, `launch` *(Product Hunt & Founding launch)*.

### Skill Maintenance Commands (Terminal)
```powershell
npx skills list                                                                 # See all installed skills
npx skills add <owner/repo> --skill <name> --agent antigravity --copy -y        # Add a new skill
npx skills remove <skill-name> -y                                               # Remove a skill
npx skills update -y                                                            # Update all skills
```

---

## Chapter 4: 5 Non-Negotiable Rules (Don't Break These!)

1. **Goal-First Surface, Silent BME Engine (Zero Hand-Coded Anatomy Blobs):** Lead every screen with Body Goals, MIT `body-highlighter` Muscle Maps, Weekly Progress Bars, and 20-Min Rescue Mode (zero tape measure required!). Never hand-code anatomical human `<path>` blobs in SVG.
2. **Never duplicate BME math in React/UI files.** Always import from `src/engine/` so `npm test` protects your live app 100%.
3. **Never claim medical diagnosis or injury prevention.** Always describe GymBro as *"general wellness, workout tracking & biomechanical load-estimation software—not a medical device."*
4. **Never skip a Gate to build V2 toys early.** Do **not** build native Apple HealthKit or smartphone computer vision (OpenCap) until Gate 4 brings in your first paying Founding Members.
5. **Always finish a file save before switching threads.** Your 4 threads share memory through `docs/` and `.agents/product-marketing.md`—never leave a decision trapped only in chat!
