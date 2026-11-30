import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createApiApp, type WaitlistKVNamespace } from '../api/app.ts';
import {
  BODY_GOAL_PROFILES,
  EXERCISE_DB,
  isExerciseAvailable,
  type BodyGoal,
  type EquipmentProfile,
} from '../engine/index.ts';
import { buildBlueprint, formatCopyPlanText } from '../web/blueprintLogic.ts';

describe('Blueprint View-Model Logic (Zero Duplicated BME Math)', () => {
  const goals = Object.keys(BODY_GOAL_PROFILES) as BodyGoal[];
  const equipments: EquipmentProfile[] = ['full_gym', 'dumbbells_only', 'bodyweight_home'];

  it('produces 3 valid equipment-available moves and a 20-min Rescue Mode for every goal x equipment pair', () => {
    for (const bodyGoal of goals) {
      for (const equipment of equipments) {
        const bp = buildBlueprint({ bodyGoal, equipment, squatFeel: 'balanced' });
        assert.equal(bp.topMoves.length, 3, `Expected 3 moves for ${bodyGoal}/${equipment}`);
        assert.equal(bp.rescuePlan.estimatedMinutes, 20);
        assert.equal(bp.rescuePlan.recommendedMovements.length, 3);

        for (const item of bp.topMoves) {
          assert.equal(isExerciseAvailable(item.exercise, equipment), true);
          if (bodyGoal !== 'athletic_strength') {
            assert.notEqual(item.exercise.isBallistic, true);
          }
        }
        for (const rescueMove of bp.rescuePlan.recommendedMovements) {
          const def = EXERCISE_DB[rescueMove.exerciseId];
          assert.ok(def, `Missing exercise definition for ${rescueMove.exerciseId}`);
          assert.equal(isExerciseAvailable(def, equipment), true);
        }
      }
    }
  });

  it('maps forward_lean squat feel to Hip-Dominant build with equipment-matched Smart Swap', () => {
    const bpHome = buildBlueprint({
      bodyGoal: 'balanced_hypertrophy',
      equipment: 'bodyweight_home',
      squatFeel: 'forward_lean',
    });
    assert.equal(bpHome.archetype.id, 'hip_dominant');
    assert.ok(bpHome.smartSwap.swapRecommendation.toLowerCase().includes('split squat'));

    const text = formatCopyPlanText(bpHome, 'https://gymbro.app');
    assert.ok(text.includes('Home Bodyweight'));
    assert.ok(text.includes('https://gymbro.app/blueprint?utm_source=card_share&utm_medium=text'));
  });
});

describe('Hono API & Redirects (/calculator -> /blueprint, Zod Waitlist)', () => {
  const app = createApiApp();

  it('redirects /calculator and / to /blueprint preserving query parameters', async () => {
    const calcRes = await app.request('http://localhost/calculator?utm_source=reddit&utm_campaign=wr');
    assert.equal(calcRes.status, 301);
    assert.equal(calcRes.headers.get('location'), '/blueprint?utm_source=reddit&utm_campaign=wr');

    const rootRes = await app.request('http://localhost/?utm_source=card_share');
    assert.equal(rootRes.status, 302);
    assert.equal(rootRes.headers.get('location'), '/blueprint?utm_source=card_share');
  });

  it('returns healthy status from /api/health', async () => {
    const res = await app.request('http://localhost/api/health');
    assert.equal(res.status, 200);
    const json = (await res.json()) as { ok: boolean; service: string };
    assert.equal(json.ok, true);
    assert.equal(json.service, 'gymbro-api');
  });

  it('rejects invalid email or invalid enum on POST /api/waitlist', async () => {
    const badEmail = await app.request('http://localhost/api/waitlist', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: 'not-an-email',
        bodyGoal: 'v_taper_aesthetics',
        equipment: 'full_gym',
      }),
    });
    assert.equal(badEmail.status, 400);

    const badGoal = await app.request('http://localhost/api/waitlist', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: 'alex@example.com',
        bodyGoal: 'invalid_goal',
        equipment: 'full_gym',
      }),
    });
    assert.equal(badGoal.status, 400);
  });

  it('accepts valid waitlist signup and persists to KV when bound, then updates tracker', async () => {
    const store = new Map<string, string>();
    const mockKv: WaitlistKVNamespace = {
      async get(key) {
        return store.get(key) ?? null;
      },
      async put(key, value) {
        store.set(key, value);
      },
    };

    const signupRes = await app.request(
      'http://localhost/api/waitlist',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email: '  Alex@Example.com ',
          bodyGoal: 'v_taper_aesthetics',
          equipment: 'dumbbells_only',
          squatFeel: 'forward_lean',
          hipToKneeMomentRatio: 1.42,
          usedExactProportions: false,
          utmSource: 'reddit',
        }),
      },
      { WAITLIST_KV: mockKv },
    );
    assert.equal(signupRes.status, 201);
    const body = (await signupRes.json()) as { ok: boolean; email: string; persistence: string };
    assert.equal(body.ok, true);
    assert.equal(body.email, 'alex@example.com');
    assert.equal(body.persistence, 'kv');
    assert.ok(store.has('waitlist:alex@example.com'));

    const trackerRes = await app.request(
      'http://localhost/api/waitlist/tracker',
      {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'alex@example.com', currentTracker: 'hevy' }),
      },
      { WAITLIST_KV: mockKv },
    );
    assert.equal(trackerRes.status, 200);
    const saved = JSON.parse(store.get('waitlist:alex@example.com')!) as { currentTracker: string };
    assert.equal(saved.currentTracker, 'hevy');
  });
});
