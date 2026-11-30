# Product Marketing Context

**Document version:** v2
**Last updated:** 2026-11-28

## Product Overview
**One-liner:** Build the body you want with a 5-second workout notepad—personalized to your gear and build, backed silently by exercise science.
**What it does:** GymBro turns a specific physique or strength goal into a clear visual muscle roadmap and weekly set targets, picks the highest-impact exercises for your build and available equipment (`Full Gym`, `Dumbbells Only`, or `Zero-Equipment Home Bodyweight`) in 15 seconds with **zero tape measure required** (via a 1-tap relatable squat-feel check, with optional exact measurements tucked in Advanced), and keeps you consistent for 12+ weeks with live weekly progress bars and a 1-tap **20-Minute Rescue Mode** on tired or busy days. Every set logs in under 5 seconds via plain-text shorthand (`incline db 26kg x 10 @8` or `pushup x 18 @8`), while our coupled 4-pillar biomedical engineering (BME) engine runs **silently under the hood** to guide next-set weights, smart swaps, readiness, and joint-friendly pacing without overwhelming users with jargon.
**Product category:** Evidence-based workout logger & personalized hypertrophy/strength training app (sits alongside workout trackers like Strong/Hevy and smart hypertrophy apps like RP, while also serving bodyweight/home trainees like Freeletics).
**Product type:** Mobile-first Progressive Web App (PWA) / Consumer SaaS with a Month-3 B2B2C Coach tier.
**Business model:** Freemium + 14-day Reverse Trial (no credit card required) subscription SaaS, plus a capped 100-seat Founding Member launch offer (Merchant of Record — Lemon Squeezy / Paddle; 14-day refund guarantee).
- **Free Forever:** Unlimited notepad logging (gym + bodyweight shorthand), 1 active Body Goal with Weekly Body-Goal Progress Bars & Streak, e1RM history, and 1-time 2D Biomechanics & Movement-Match Card (+ 14-day full Pro Reverse Trial on signup).
- **Founding Member (Launch — hard cap 100 seats):** $29/yr (locked while active) or $49 one-time lifetime (all V1/V1.x Pro features).
- **GymBro Pro:** $9.99/mo or $69/yr ($5.75/mo — save 42%) — Anthropometry-adjusted Movement Impact Swaps across all equipment profiles, Calibrated RIR/Velocity-Loss autoregulation, bodyweight leverage progression cues, automatic 20-Min Rescue Mode, 5-site Muscle–Tendon Imbalance Radar, Sleep/AM-PM/HRV readiness scaling, Weekly BME Digest email, and 1-click Strong/Hevy CSV import.
- **GymBro Coach (Month 3 B2B2C):** $39/mo or $390/yr for up to 20 active clients (+$2/mo per additional active client; Pro access included for active clients, shareable client anthropometry intake links, and weekly client tendon-load summary).

## Target Audience
**Target users / companies:**
- **B2C Primary:** Individual strength, hypertrophy, and home/bodyweight lifters (ages 22–45) who care about visible body-composition results, joint longevity, and fast logging without bloated social feeds or rigid 90-minute templates.
- **B2B2C Expansion (Month 3):** Independent online strength/hypertrophy coaches, personal trainers, and return-to-lifting physiotherapists managing 5–40 remote clients.

**Decision-makers:**
- **B2C:** The lifter themselves (self-serve mobile PWA; low-friction entry via the free zero-login 2D Squat & Deadlift Biomechanics Lever Calculator).
- **B2B2C:** Solo online coach or clinic/studio lead deciding on client programming and load-monitoring software.

**Primary use case:** Translating a concrete body goal into high-ROI, bone-structure-matched workouts—at a commercial gym, with home dumbbells, or with zero equipment—and maintaining multi-month consistency without burnout, guesswork, or nagging tendon overload.

**Jobs to be done:**
- *"Tell me which exercises actually build the muscles I want for my proportions and the gear I have today, instead of copying a generic influencer split."*
- *"Log my sets in seconds on the gym floor (or living room floor) and immediately tell me what to do on the next set—without tapping through six dropdowns."*
- *"Keep my weekly progress and streak alive when work explodes, I sleep 5 hours, or I'm traveling without a gym."*
- *(Coaches)* *"Spot which clients have leverage mismatches or tendon load creeping up before they drop off or flare up, without building custom spreadsheets for each person."*

**Use cases:**
- **Science-based gym lifting:** Choosing between High-Bar, Low-Bar, Safety-Bar Squat, or Leg Extension based on femur-to-torso ratio and Hip:Knee moment ratio, while tracking effective sets toward a `V-Taper & Lean Aesthetics` or `Full-Body Muscle Mass` goal.
- **Zero-equipment home / travel training:** Logging `pushup x 18 @8` or `bss x 12 @8 3s` with real biomechanical bodyweight load fractions (`0.64×` to `1.0×` body mass), getting leverage-progression cues when rep ceilings are hit, and running 20-minute bodyweight Rescue Mode on travel days.
- **Injury-conscious consistency:** Detecting when fast muscle force gains outpace slower tendon adaptation (~24 d vs. ~84 d) across 5 tissue sites (patellar, Achilles, lumbar L4–S1, rotator cuff, elbow) and inserting targeted slow/isometric loading cues before nagging pain forces a layoff.
- **Sleep-adjusted evening workouts:** Automatically trimming rep-endurance targets, adding an RIR safety buffer, or triggering 20-Minute Rescue Mode when a user logs <= 6 hours of sleep before a PM session.
- **Remote coaching oversight:** Sending a new client a 60-second anthropometry link to generate their lever profile and receiving a weekly digest of goal completion and elevated tissue-load flags.

## Personas
| Persona | Cares about | Challenge | Value we promise |
|---------|-------------|-----------|------------------|
| **Science-Based Gym Lifter** *(Intermediate/advanced lifter following evidence-based hypertrophy/strength content)* | Stimulus-to-fatigue ratio (SFR), effective weekly sets, accurate RIR/e1RM progression, and biomechanical leverage | Standard loggers are dumb spreadsheets; smart apps ignore individual bone levers (e.g., prescribing flat Back Squats for quads to a long-femur lifter) and treat every RIR estimate as accurate despite human underprediction bias | Notepad-speed logging backed by peer-reviewed BME math: bone-matched movement scoring, Bayesian RIR calibration, velocity-loss sweet spots, and 1-click Strong/Hevy CSV import |
| **Busy Home / Bodyweight Lifter** *(Remote worker, parent, or frequent traveler with dumbbells or zero machines)* | Visible body recomposition or lean muscle in 20–45 minutes at home without buying a gym membership or rack | Most serious lifting apps assume barbells and cable stacks; bodyweight apps (like Freeletics) push random high-fatigue HIIT circuits instead of structured hypertrophy and real progression | Full body-goal targeting and progressive overload with `dumbbells_only` or `bodyweight_home` profiles—real bodyweight load fractions, leverage progression cues, unilateral 3 s tendon holds, and 20-Min Rescue Mode |
| **Injury-Conscious Professional** *(30–48 yr old lifter balancing career, sleep debt, and past knee/back/shoulder flare-ups)* | Staying consistent for years, looking athletic, and avoiding the 6-week layoff cycle from tendon flare-ups or overreaching | Generic templates ignore bad sleep + PM fatigue and ramp volume faster than tendons adapt; skipping two workouts spirals into quitting for a month | Silent 5-site Muscle–Tendon Imbalance monitoring, sleep/AM-PM readiness scaling, and automatic 20-Min Rescue Mode so bad weeks preserve muscle and streaks instead of causing flare-ups or guilt |
| **Independent Strength / Rehab Coach** *(Online hypertrophy coach or return-to-lifting physio, Month 3 B2B2C)* | Client adherence, individualized exercise selection, and scalable load oversight across 10–30 clients | Calculating client leverage differences and auditing cumulative joint stress manually takes hours per week in Google Sheets | 60-second client anthropometry intake cards + automated weekly goal-completion and tissue-load summaries for up to 20 clients at $39/mo |

## Problems & Pain Points
**Core problem:** Lifters fail to reach their body goals for three connected reasons: they run generic exercises that fight their bone structure, they log workouts with tools that either slow them down or give zero biomechanical feedback, and they lose consistency the moment sleep, work, or travel breaks their ideal gym routine.

**Why alternatives fall short:**
- **Dumb workout loggers (Strong, Hevy):** Record sets neatly but have zero biomechanical brain—they cannot tell a long-femur lifter why Back Squats are hammering their lower back instead of their quads, cannot calibrate sloppy RIR estimates, cannot track muscle-tendon lag, and leave you stranded when you miss a full gym session.
- **Rigid hypertrophy templates (RP Hypertrophy):** Strong science branding, but priced aggressively (~$35/mo), locked to rigid mesocycle grids and commercial-gym assumptions, slow to adapt to sudden 20-minute home/travel days, and blind to individual skeletal lever ratios and multi-week tendon adaptation lag.
- **Gamified bodyweight / HIIT apps (Freeletics):** Great marketing for home users, but optimize for sweat, burpees, and exhaustion rather than targeted hypertrophy stimulus, effective weekly sets per muscle group, or bone-matched joint mechanics.
- **Apple Notes & Spreadsheets:** Fastest input on the gym floor, but zero automated e1RM tracking, zero weekly muscle-volume rollups, zero readiness or tendon load awareness, and high abandonment once manual tracking becomes a chore.

**What it costs them:**
- **Wasted months ("junk volume"):** Grinding sets that either fall short of effective hypertrophy tension or overshoot into >48-hour neuromuscular recovery debt.
- **Preventable training layoffs:** Pushing muscle force faster than tendons adapt—or lifting heavy on a 5-hour-sleep evening—leading to nagging knee, Achilles, elbow, or low-back setbacks that erase 6–12 weeks of progress.
- **The all-or-nothing drop-off:** Missing two planned 75-minute gym sessions due to travel or deadlines, feeling behind, and abandoning the program completely.
- **Subscription bloat:** Paying $30–$35/month for rigid apps that still require a second tracker or custom notes.

**Emotional tension:** Frustration of working hard without seeing matching physique changes; quiet anxiety that the next heavy squat block will aggravate an old knee or back issue; guilt whenever real life breaks a "perfect" 5-day gym split.

## Competitive Landscape
**Direct:**
- **Strong** — Clean, familiar barbell logger, but stagnant development and zero intelligence: no body-goal set budgeting, no anthropometry/leverage scoring, no RIR calibration, no tendon-load modeling, and weak bodyweight progression support.
- **Hevy** — Polished UI with a social feed, but fundamentally a passive logbook. Built around sharing workouts rather than biomechanical precision; gives no exercise-to-body-goal alignment by bone structure, no readiness modulation, and no Rescue Mode for chaotic weeks.
- **RP Hypertrophy App (Renaissance Periodization)** — Credible evidence-based brand and volume autoregulation, but expensive (~$35/mo), web-grid UI feels clinical-heavy and rigid, assumes commercial gym equipment, does not model individual bone levers (femur/torso/tibia) or dual-timescale tendon lag, and lacks fast notepad entry or zero-equipment home Rescue Mode.
- **Freeletics** — Dominant home/bodyweight brand, but oriented around timed conditioning circuits, high-rep fatigue, and gamified "coach" workouts rather than precision body-goal hypertrophy, effective-set math, biomechanical load fractions, or joint-friendly slow-tension tendon conditioning.

**Secondary:**
- **Apple Notes / Notion / Google Sheets** — Unbeatable raw typing speed, which is why experienced lifters keep falling back to them; falls short because there is zero automatic progress calculation, no weekly muscle-group progress bars, no exercise-swap intelligence, and no longitudinal load tracking.
- **WHOOP / Oura / Garmin Readiness Scores** — Track sleep and HRV passively, but stop at generic recovery percentages; they do not translate acute sleep loss + PM timing into specific lifting load adjustments, RIR buffers, or a concrete 20-minute workout plan.

**Indirect:**
- **1-on-1 Online Strength Coaches / Personal Trainers ($150–$400/mo)** — High accountability and individualized swaps, but cost-prohibitive for most lifters and still rarely compute quantitative sagittal moment arms or dual-timescale tendon EMAs.
- **YouTube / TikTok / Reddit Program Hopping** — Free and endlessly entertaining, but encourages constant routine switching, conflicting biomechanics advice, and zero personalization to the lifter's own proportions or weekly recovery budget.

## Differentiation
**Key differentiators:**
- **One body-goal engine across every environment (`full_gym | dumbbells_only | bodyweight_home`):** The same weekly muscle-group targets, movement scoring, and Rescue Mode work seamlessly whether you have a full barbell gym, a pair of dumbbells, or just a living room floor.
- **Bone-structure movement matching (`Pillar 0` + `Pillar 3`):** Translates 4 quick body proportions (height, torso, femur, tibia + optional arm span/ankle mobility) into sagittal Hip:Knee moment ratios, trunk lean estimates, a 20–100 Movement-to-Goal Alignment Score, and equipment-aware exercise swaps you can actually perform.
- **Notepad-speed input (`<5 s/set`):** Type `squat 100kg x 6 @8`, `rdl 225lb x 8 rir 2 3s`, or `pushup x 18 @8` with one thumb—no nested menus, no form friction—and get an immediate next-set load, rep, or leverage cue.
- **Anti-guilt consistency architecture (Weekly Progress Bars + 20-Min Rescue Mode):** Tracks effective weekly sets per muscle group and automatically offers a 20-minute Minimum-Effective-Dose session (top 3 lagging priority muscles, 2 sets each, matched to your equipment) whenever readiness drops below 65/100 or you only have <= 25 minutes.
- **Silent 4-pillar BME engine grounded in peer-reviewed literature:**
  - *Pillar 1:* Bayesian RIR bias calibration + velocity-loss sweet spots (20–28% hypertrophy / 10–22% strength) + intra-session fatigue stop cues.
  - *Pillar 2:* Dual-timescale 5-site Muscle–Tendon Imbalance & ACWR tracking (~24 d muscle demand vs. ~84 d tendon stiffness adaptation, including zero-machine 3 s unilateral isometric holds).
  - *Pillar 3:* 2D rigid-body squat & deadlift lever surrogate scaling muscle weights and joint loads.
  - *Pillar 4:* Sleep duration (<= 6 h), AM vs. PM timing, and conservative morning ln(RMSSD) (>= 3 min window) readiness scaling.
- **Zero-migration pain:** 1-click Strong and Hevy CSV import replays the past 12 weeks of workouts through the BME engine so Muscle–Tendon status and e1RM baselines populate on Day 1.

**How we do it differently:** Competitor apps either give you an empty logbook (Strong/Hevy) or force you into a heavy, gym-only spreadsheet grid (RP) or random sweat circuits (Freeletics). GymBro puts Apple Notes speed on the surface and hides real biomechanical engineering underneath—so the user only sees three clear things: their body-goal progress bars, how well today's movements fit their build, and what to do on the next set (or a 20-minute Rescue session when life hits).

**Why that's better:** You stop doing exercises that fight your levers, stop accumulating junk volume past the neuromuscular fatigue cliff, spot silent tendon overload weeks before it derails a block, and never lose a week of progress just because you slept poorly or missed the gym.

**Why customers choose us:** Serious training intelligence at a fraction of RP's price ($9.99/mo or $69/yr vs. ~$35/mo), faster to log than Strong or Hevy, and genuinely useful at home or on the road—not just inside a commercial gym.

## Objections
| Objection | Response |
|-----------|----------|
| **"I already have years of workout history in Strong or Hevy—switching sounds painful."** | GymBro Pro includes a 1-click Strong/Hevy CSV importer that replays your last 12 weeks through the BME engine, so your e1RM curves and 5-site Muscle–Tendon baseline populate immediately on Day 1. You can also test our free 2D Biomechanics Calculator in 30 seconds with zero login before moving anything. |
| **"Isn't all this biomedical engineering math way too complicated for the gym floor?"** | You never see an equation unless you tap the collapsible drawer. On the workout screen, you type one line (`squat 100kg x 6 @8` or `pushup x 18 @8`) and see plain-English progress bars, a Movement Match badge, and one next-set cue. The BME math runs quietly in the background. |
| **"I don't have a full gym—just dumbbells or my bodyweight at home. Is this only for powerlifters?"** | No. Every body goal, movement swap, and 20-Minute Rescue session adapts to `Full Gym`, `Dumbbells Only`, or `Zero-Equipment Home Bodyweight`. Bodyweight sets use real biomechanical load fractions (e.g., `0.64×` BW on push-ups, `0.85×` BW on Bulgarian Split Squats) and automatically prompt tempo or leverage progressions when you outgrow high reps. |
| **"How accurate are 4 self-measured body proportions without a motion-capture lab?"** | They are 2D sagittal lever estimates—not a clinical gait lab—and we say so openly. Even a rough tape-measure ratio of femur, tibia, and torso reliably distinguishes hip-dominant from quad-dominant squat mechanics (Demers et al., 2018) and points you to higher-ROI stance, bar, and exercise choices far better than one-size-fits-all templates. |
| **"Can GymBro diagnose my tendonitis or prevent injuries?"** | No—GymBro is general wellness and biomechanical load-estimation software, never a medical device. It estimates when your logged muscular workload is outpacing typical tendon adaptation timelines so you can train smarter; if you have pain or a suspected injury, consult a qualified healthcare professional or physiotherapist. |

**Anti-persona:**
- **Social-first gym influencers** looking for a Strava-style feed, emoji reactions, and public leaderboards (Hevy fits them better).
- **Random daily HIIT / calorie-burn seekers** who want loud motivational coaching videos, 15-minute ab-blaster challenges, and sweat entertainment rather than structured progressive overload (Freeletics / Apple Fitness+ fits them better).
- **Patients seeking clinical rehab diagnosis or medical treatment** for acute pain, torn ligaments, or diagnosed tendinopathy (they need a licensed physiotherapist or sports medicine physician).

## Switching Dynamics
**Push:**
- Plateauing on generic programs despite logging faithfully in Strong/Hevy ("I'm squatting heavier, why are my quads still lagging and my lower back always cooked?").
- Sticker shock from $35/mo hypertrophy apps (RP) combined with rigid gym-only templates that punish missed days.
- Repeated cycle of pushing hard for 4–6 weeks, hitting a busy/low-sleep stretch or a nagging knee/elbow flare-up, and losing all momentum.
- Frustration with home/bodyweight apps that prescribe endless burpees instead of real muscle-building progression.

**Pull:**
- Immediate "aha" moment from the free 30-second 2D Squat & Deadlift Lever Calculator showing *why* certain lifts feel awkward for their proportions—and which swaps match their goal and gear.
- Logging a set in 5 seconds like Apple Notes (`squat 100kg x 6 @8` or `pushup x 18 @8`) while still getting smart next-set autoregulation.
- Relief of 20-Minute Rescue Mode: keeping weekly progress and streaks intact on brutal workdays or hotel trips with zero guilt.
- Transparent, peer-reviewed sports science (not bro-science black boxes) at an indie price ($29/yr Founding / $9.99/mo or $69/yr Pro).

**Habit:**
- Years of muscle memory and archived PR history inside Strong, Hevy, or an Apple Notes folder.
- Comfort of running the same familiar 4-day split without measuring body segments or thinking about RIR calibration.

**Anxiety:**
- Fear of losing historical workout logs or spending an hour setting up routines before the first workout.
- Skepticism toward "AI" or "science-backed" fitness apps that overpromise gimmicky scores and clutter the screen during rest periods.
- Worry that measuring torso/femur/tibia proportions will feel tedious or imprecise.

## Customer Language
**How they describe the problem:**
- *"I have long femurs and squatting always turns into a good morning—my lower back gives out before my quads."*
- *"Strong and Hevy are clean, but they're basically glorified notebooks. They don't tell me if my volume is junk or when to back off."*
- *"RP is great science, but $35 a month is steep and the second I travel or have a crazy week at work, the whole meso feels derailed."*
- *"I work out at home with dumbbells and bodyweight, and every app either assumes I have a hack squat machine or makes me do random HIIT burpees."*
- *"My muscles feel strong enough to add weight, then week 5 my patellar tendon or elbow starts barking."*
- *"I slept 5 hours, worked until 6 PM, and skipped the gym completely because I didn't have energy for a 75-minute session."*

**How they describe us:** *(Target positioning language — validate and replace with real alpha tester verbatim quotes post-Gate 3.)*
- *"Apple Notes speed with a biomechanics lab running quietly underneath."*
- *"Finally told me why my back squat wasn't growing my quads—and gave me a swap I can actually do at home."*
- *"20-Minute Rescue Mode saved my streak three times this month when work blew up."*
- *"Gives me the math behind my levers and tendon load without making me feel like I'm operating a spreadsheet between sets."*

**Words to use:**
- Bone structure / bone levers / proportions
- Effective sets / weekly progress bars
- Movement-to-Goal Match / high-ROI swaps
- 20-Minute Rescue Mode / Minimum Effective Dose
- Notepad-fast / one-thumb logging
- Full gym, dumbbells, or zero-equipment home
- Calibrated RIR / neuromuscular fatigue / velocity-loss sweet spot
- Muscle–tendon load balance / tendon adaptation lag
- Biomechanical load estimation / evidence-based training optimization

**Words to avoid:**
- "Medical," "clinical diagnosis," "injury prevention guarantee," "cures/treats tendonitis" (SaMD regulatory violation)
- "AI-powered" / "AI personal trainer" (we use deterministic, peer-reviewed biomechanical & physiological equations—not hallucinating LLM workout plans)
- "No excuses," "crush it," "beast mode," "grind," "hustle" (conflicts with our calm, anti-guilt consistency philosophy)
- "All-in-one fitness platform," "revolutionary," "unlock your full potential," "seamless" (generic category/AI filler)
- "Toning," "fat-blasting," "shred," "melt fat" (gimmicky fitness-infomercial language)

**Glossary:**
| Term | Meaning |
|------|---------|
| **Body Goal** | One of 5 concrete training targets (`V-Taper & Lean Aesthetics`, `Full-Body Muscle Mass`, `Body Recomposition`, `Glute & Lower-Body Sculpt`, `Athletic Strength & Resilience`) that sets weekly effective-set budgets per muscle group. |
| **Equipment Profile** | The user's available training setup (`full_gym`, `dumbbells_only`, or `bodyweight_home`), filtering every movement recommendation, swap, Rescue workout, and tendon protocol so users only see exercises they can actually perform. |
| **Movement-to-Goal Impact Score** | A 20–100 alignment score showing how effectively a given exercise builds the user's chosen Body Goal after adjusting muscle stimulus weights for their bone levers and systemic fatigue. |
| **20-Minute Rescue Mode** | An automatic (or 1-tap) Minimum-Effective-Dose workout—top 3 lagging priority muscles, 2 sets each, ~20 minutes—triggered when readiness drops below 65/100 or time is <= 25 minutes, preserving muscle and weekly streaks anywhere (including zero-equipment home/travel). |
| **Notepad Logger** | Single-line plain-text set input supporting both weighted (`squat 100kg x 6 @8`) and bodyweight (`pushup x 18 @8`, `bss x 12 @8 3s`) shorthand in under 5 seconds. |
| **Calibrated RIR** | Reps-in-Reserve adjusted by a Bayesian bias filter to correct humans' well-documented tendency to underpredict reps to failure, paired with estimated Velocity Loss (% VL) sweet spots. |
| **Muscle–Tendon Imbalance Index** | A dual-timescale load ratio comparing faster muscle force-demand adaptation (~24-day time constant) against slower tendon stiffness stimulus (~84-day time constant, >70% 1RM & ~3 s strain) across 5 tissue sites. |
| **Biomechanics Card** | Shareable 2D sagittal squat/deadlift lever summary card generated from 4 body measurements (trunk lean, Hip:Knee torque ratio, stance/bar match, and top 3 goal-matched movements). |

## Brand Voice
GymBro sounds like a sharp biomedical engineer who actually lifts—calm, direct, numbers-backed, and deeply respectful of the user's time and real-world constraints.

| Attribute | Means | Doesn't mean | Example line |
|-----------|-------|--------------|--------------|
| **Engineer-plain** | Concrete numbers, lever ratios, and clear mechanisms in short everyday sentences | Academic wall-of-text jargon or vague motivational slogans | "With a 1.42 Hip:Knee ratio, Back Squat shifts load to your glutes and lower back. Try Heel-Elevated Bulgarian Split Squats for direct quad growth." |
| **Quietly smart** | Shows the simple user action first and keeps the equations one tap away in a drawer | Hiding how recommendations work (black-box "AI") or dumping telemetry on the logging screen | "Hold 100 kg × 6 (~2 RIR). Right inside your 20–28% hypertrophy sweet spot." |
| **Anti-guilt pragmatic** | Meets the user in real life—5 hours of sleep, 20 minutes free, hotel floor, zero machines | Toxic "no excuses" hustle culture or letting standards slide into meaningless workouts | "Slept 5 hours before a PM session. Switched to 20-Min Rescue Mode: 6 focused sets to keep your muscle and streak alive." |
| **Honest about boundaries** | Names assumptions, model limits, and non-medical scope plainly without fine-print evasiveness | Cold legalese or overclaiming clinical precision from a tape measure | "This is a 2D biomechanical estimate for training optimization—not a medical device. If a joint hurts, see a physio." |

**Tone by context:**
- **Support:** Calm, direct, ownership-first. Answer the fix in the first sentence; if a parser bug or import edge case is our fault, say so plainly and give the workaround immediately.
- **Launch:** Specific over loud. Lead with what the tool calculates, who it helps (gym and home), and one real biomechanical insight—zero superlatives or hype countdowns.
- **Errors and in-product messages:** One sentence on what happened, one sentence on the exact format or fix (e.g., `Could not parse "sq 100". Try "squat 100kg x 6 @8" or "pushup x 18 @8".`). Never joke when a user is mid-set or blocked.
- **Sales / Paywalls / Coach outreach:** Peer-to-peer operator tone. Trigger upgrade moments only after a visible "aha" (e.g., inspecting the 5-site Tendon Radar or importing Strong/Hevy history); state the exact price and value without guilt or countdown gimmicks.
- **Social (Reddit, X, short video):** Teach first with real biomechanics diagrams, lever math, and cited studies (Demers 2018, Bohm 2015, Craven 2022). Earn clicks to the free calculator through genuine utility, never spammy self-promotion.
- **Legal / Non-medical disclaimers:** Plain, unambiguous English. No buried 8-point walls of text; state clearly what the software estimates and what it does not diagnose or treat.

**Terms we own:**
- **20-Minute Rescue Mode** (never "lazy workout" or "cheat day session")
- **Movement-to-Goal Match** (never "AI exercise picker")
- **Notepad Logger** (never "data entry form")
- **Biomechanics Card** (never "body scan report")
- **Muscle–Tendon Balance / Load Estimate** (never "injury predictor" or "tendonitis detector")

**Never use (and why):**
- **"AI-powered" / "AI coach"** — Misleading; GymBro runs transparent, deterministic peer-reviewed biomechanical and physiological models, which is *why* lifters trust it.
- **"Prevents injuries" / "Diagnoses tendonitis" / "Medical-grade"** — Creates SaMD (Software as a Medical Device) regulatory risk and makes an unprovable clinical claim.
- **"Hustle," "grind," "no excuses," "beast mode"** — Alienates busy professionals, home lifters, and injury-conscious trainees; contradicts Rescue Mode.
- **"Seamless," "revolutionary," "game-changing," "all-in-one platform"** — Empty marketing filler that destroys credibility with science-based lifters.
- **"Toning" / "melt fat"** — Signals low-credibility fitness marketing to our core ICP.

## Non-Medical & Regulatory Guardrails (SaMD Compliance)
*Mandatory across all copywriting, landing pages, calculators, emails, in-app alerts, paywalls, and social posts.*

- **Approved positioning:** General wellness, biomechanical load estimation, and evidence-based training optimization software.
- **Hard red lines:**
  - Never claim medical diagnosis, clinical screening, treatment, rehabilitation, or guaranteed injury prevention.
  - Never label an alert as "tendonitis," "tendinopathy," "injury detected," or "clinically validated." Use **"elevated muscle–tendon load imbalance," "adaptation lag estimate,"** or **"acute mechanical load spike."**
  - Always frame Pillar 2 protocols (e.g., heavy slow loading / 3 s unilateral isometric holds) as **evidence-based conditioning options from published sports-science literature**, not medical prescriptions.
- **Standard short disclaimer (footer / calculator / card):**
  > *GymBro is a general wellness and biomechanical load-estimation tool for training optimization—not a medical device. Outputs are mathematical estimates based on published exercise science and do not constitute medical advice, diagnosis, treatment, or injury prevention. If you experience pain or suspect an injury, consult a qualified healthcare professional.*
- **Standard micro-disclaimer (in-app Tendon Radar / Readiness alerts):**
  > *Biomechanical load estimate for training guidance only—not medical advice.*

## Proof Points
*(Pre-launch status as of 2026-11-28: engine and physiological simulations are verified; user metrics and testimonials will be populated after Gate 2 calculator launch and Gate 3 Closed Alpha. Never fabricate user counts or testimonials.)*

**Metrics & Technical Validation (Available Now):**
- **4 coupled BME pillars** implemented in deterministic TypeScript (`src/engine/pillar0–4`), passing 13/13 automated unit & integration tests and a 5-archetype physiological verification simulator.
- **Grounded in 10+ peer-reviewed PMC sports biomechanics & physiology studies**, including:
  - *Pillar 1 (RIR/VL/Fatigue):* Refalo et al. (2023), Grgic et al. (2022), Hickmott et al. (2022), Jukic et al. (2023), Steele et al. (2017).
  - *Pillar 2 (Muscle–Tendon & Spine):* Bohm, Mersmann & Arampatzis (2015), Mersmann et al. (2017), von Arx et al. (2021).
  - *Pillar 3 (Anthropometry):* Demers et al. (2018), Kristiansen et al. (2021), Murawa et al. (2020).
  - *Pillar 4 (Sleep & HRV):* Craven et al. (2022), Bourdillon et al. (2017), Schmitt et al. (2015), Granero-Gallegos et al. (2020).
- **22 curated gym, dumbbell, and zero-equipment bodyweight movements** with explicit muscle weights, 5-site tissue weights, bodyweight load fractions (`0.64×`–`1.0×` BW), and leverage progressions.
- **Sub-5-second set logging** via natural notepad syntax (`squat 100kg x 6 @8`, `pushup x 18 @8`, `bss x 12 @8 3s`).

**Customers:** *Pre-launch — Closed Alpha recruiting 20–30 waitlist lifters in Gate 3 (Weeks 3–4).*
**Testimonials:** *None yet — collect verbatim alpha feedback in Week 4 and Founding Member quotes in Week 6.*

**Value themes:**
| Theme | Proof |
|-------|-------|
| **Goal-first, equipment-flexible** | 5 Body Goal profiles mapped to weekly effective-set budgets across `full_gym`, `dumbbells_only`, and `bodyweight_home` with verified bodyweight load fractions (`src/engine/pillar0_goals_consistency.ts`, `exercises.ts`). |
| **Matched to your bone levers** | 2D sagittal static-equilibrium squat & deadlift surrogate computing Hip:Knee torque ratios, trunk lean, stance/bar placement, and adjusted muscle stimulus weights (`pillar3_anthropometry.ts`). |
| **Built for 12+ week consistency** | Weekly muscle progress bars, forgiving weekly streak floor (`>= 2` sessions), automatic 20-Min Rescue Mode when readiness `< 65/100` or time `<= 25 min`, and dual-timescale 5-site tendon lag tracking (`pillar0`, `pillar2`, `pillar4`). |
| **Fast as Apple Notes** | Single-line shorthand parser supporting kg/lb, RPE/RIR, tempo seconds, failure anchors, and pure/weighted bodyweight sets (`notepad_parser.ts`). |

## Goals
**Business goal:** Validate demand with a zero-budget organic acquisition wedge and convert our first **20–50 paying Founding Members ($900–$2,500 initial revenue)** within 8 weeks, followed by opening the **B2B2C Coach tier ($39/mo)** in Month 3.
**Conversion action:**
- **Gate 2 (Week 2):** Run the free zero-login **2D Body-Goal & Squat/Deadlift Lever Analyzer** -> download/share Biomechanics Card -> join the **Founding Beta waitlist** (email capture).
- **Gate 3 (Weeks 3–4):** Waitlist invite -> complete 60-second onboarding (Body Goal + Equipment + 4 proportions) -> log 3+ sessions in Week 1.
- **Gate 4 (Weeks 5–8):** Activate Founding Member ($29/yr or $49 lifetime) or GymBro Pro ($9.99/mo or $69/yr) after hitting an in-app value moment (or after the 14-day Reverse Trial).

**Current metrics / Alpha KPI targets (to lock in Sprint 4 via `metrics-dashboard`):**
- Gate 2 target: 50+ calculator runs and initial waitlist signups.
- Gate 3 target: 20+ active alpha lifters; >= 30% logging 3+ sessions in Week 1; track Day-1 onboarding completion %, Calculator-to-waitlist conversion %, and **Week-4 Consistency Rate** (% maintaining a 4-week streak via normal or Rescue Mode).
- Gate 4 target: 20–50 paying Founding Members; 3–10 coaches pitched/onboarded into Coach Beta.

## Learnings
*Decisions and tested lessons. Newest first. Keep it to about 20 active entries.*
| Date | Learning | Evidence | Applies to | Status |
|------|----------|----------|------------|--------|

## Changelog
*Newest first. One line per revision: what changed and why.*
- v2 (2026-11-28) — Locked pricing in `docs/product.md` (Free + 14-day Reverse Trial, 100-seat Founding Member at $29/yr or $49 lifetime, GymBro Pro raised from $7.99/$59 draft to $9.99/mo or $69/yr, Month-3 Coach at $39/mo or $390/yr for 20 active clients with client Pro included).
- v1 (2026-11-28) — Initial context auto-drafted from `docs/product.md`, `docs/EXECUTION_PLAYBOOK.md`, `docs/marketing.md`, `docs/ui-ux.md`, and `src/engine/` (Pillars 0–4, exercises, notepad parser).
