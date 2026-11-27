# GymBro — Biomedical Engineering Workout Engine

A zero-friction, notepad-simple workout logger backed by a coupled 4-pillar biomedical engineering engine grounded in peer-reviewed sports biomechanics and exercise physiology literature.

## Architecture (4 Coupled Pillars)
1. **Smart Rep, Calibrated RIR & Fatigue Auto-Regulation** (`src/engine/pillar1_autoregulation.ts`)
   - Blended Epley/Brzycki e1RM, velocity-loss mapping (20–28% hypertrophy / 10–22% strength sweet spots), intra-session fatigue stop criteria, and a Bayesian RIR bias filter calibrated from AMRAP or velocity-tracked anchor sets.
2. **Muscle–Tendon Imbalance & Cumulative Joint Load Tracker** (`src/engine/pillar2_tendon.ts`)
   - Dual-timescale EMAs per tissue site (`patellar_tendon`, `achilles_tendon`, `lumbar_l4_s1`, `rotator_cuff`, `elbow_epicondyle`) comparing fast muscle force demand ($\tau \approx 24\text{ d}$) against slow tendon stiffness stimulus ($\tau \approx 84\text{ d}$, gated on $>70\%\text{ 1RM}$ and sustained $\approx 3\text{ s}$ strain).
3. **2D Anthropometric Lever Surrogate** (`src/engine/pillar3_anthropometry.ts`)
   - Computes sagittal squat & deadlift leverage from torso, femur, tibia, arm span, and ankle dorsiflexion to recommend stance width, bar placement, and deadlift style while scaling joint load factors.
4. **Sleep, AM/PM & HRV Readiness Modulator** (`src/engine/pillar4_readiness.ts`)
   - Modulates daily strength and rep-endurance capacity from acute sleep loss ($\le 6\text{ h}$), hours awake before PM vs. AM sessions, and morning $\ln\text{RMSSD}$ z-score ($\ge 3\text{ min}$ recording gate).

## Quick Start (Requires Node.js >= 22.6 / v24+)
```bash
# Run unit & integration tests
npm test

# Run 5-archetype physiological verification simulator
npm run sim
```
