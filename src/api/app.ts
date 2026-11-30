import { Hono } from 'hono';
import { z } from 'zod';

export interface WaitlistKVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

export interface ApiBindings {
  WAITLIST_KV?: WaitlistKVNamespace;
}

const BODY_GOALS = [
  'v_taper_aesthetics',
  'balanced_hypertrophy',
  'body_recomp',
  'glute_lower_focus',
  'athletic_strength',
] as const;

const EQUIPMENT_PROFILES = ['full_gym', 'dumbbells_only', 'bodyweight_home'] as const;
const SQUAT_FEELS = ['forward_lean', 'balanced', 'upright'] as const;
const TRACKERS = ['strong', 'hevy', 'notes_sheets', 'rp', 'none'] as const;

export const waitlistSignupSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address (for example, alex@gmail.com).').max(254),
  bodyGoal: z.enum(BODY_GOALS),
  equipment: z.enum(EQUIPMENT_PROFILES),
  squatFeel: z.enum(SQUAT_FEELS).optional(),
  hipToKneeMomentRatio: z.number().min(0.4).max(3.0).optional(),
  usedExactProportions: z.boolean().optional(),
  utmSource: z.string().trim().max(120).optional(),
  utmMedium: z.string().trim().max(120).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
});

export const waitlistTrackerSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  currentTracker: z.enum(TRACKERS),
});

export type WaitlistSignupPayload = z.infer<typeof waitlistSignupSchema>;
export type WaitlistTrackerPayload = z.infer<typeof waitlistTrackerSchema>;

function redirectPreservingQuery(rawUrl: string, targetPath: string): string {
  const url = new URL(rawUrl);
  return `${targetPath}${url.search}`;
}

export function createApiApp(): Hono<{ Bindings: ApiBindings }> {
  const app = new Hono<{ Bindings: ApiBindings }>();

  app.get('/', (c) => c.redirect(redirectPreservingQuery(c.req.url, '/blueprint'), 302));
  app.get('/calculator', (c) => c.redirect(redirectPreservingQuery(c.req.url, '/blueprint'), 301));
  app.get('/calculator/*', (c) => c.redirect(redirectPreservingQuery(c.req.url, '/blueprint'), 301));

  app.get('/api/health', (c) =>
    c.json({
      ok: true,
      service: 'gymbro-api',
      version: '0.2.0',
    }),
  );

  app.post('/api/waitlist', async (c) => {
    let rawBody: unknown;
    try {
      rawBody = await c.req.json();
    } catch {
      return c.json({ ok: false, error: 'Invalid JSON payload.' }, 400);
    }

    const parsed = waitlistSignupSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return c.json(
        {
          ok: false,
          error: firstIssue?.message ?? 'Invalid waitlist submission.',
          issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
        },
        400,
      );
    }

    const data = parsed.data;
    const record = {
      id: crypto.randomUUID(),
      ...data,
      createdAt: new Date().toISOString(),
    };

    // shortcut: persists to Cloudflare KV when WAITLIST_KV is bound; replace with Neon Postgres in Step 3.3
    const kv = c.env?.WAITLIST_KV;
    let persistence: 'kv' | 'memory_log' = 'memory_log';
    if (kv) {
      try {
        await kv.put(`waitlist:${data.email}`, JSON.stringify(record));
        persistence = 'kv';
      } catch (err) {
        console.error('WAITLIST_KV write failed:', err);
        return c.json(
          { ok: false, error: 'Could not save right now. Your email is still in the box; try again in a moment.' },
          503,
        );
      }
    } else {
      console.info(
        JSON.stringify({
          event: 'waitlist_submitted',
          id: record.id,
          bodyGoal: record.bodyGoal,
          equipment: record.equipment,
          utmSource: record.utmSource ?? 'direct',
        }),
      );
    }

    return c.json(
      {
        ok: true,
        id: record.id,
        email: record.email,
        bodyGoal: record.bodyGoal,
        equipment: record.equipment,
        persistence,
      },
      201,
    );
  });

  app.patch('/api/waitlist/tracker', async (c) => {
    let rawBody: unknown;
    try {
      rawBody = await c.req.json();
    } catch {
      return c.json({ ok: false, error: 'Invalid JSON payload.' }, 400);
    }

    const parsed = waitlistTrackerSchema.safeParse(rawBody);
    if (!parsed.success) {
      return c.json({ ok: false, error: 'Invalid tracker selection.' }, 400);
    }

    const { email, currentTracker } = parsed.data;
    const kv = c.env?.WAITLIST_KV;
    if (kv) {
      try {
        const existingRaw = await kv.get(`waitlist:${email}`);
        const existing = existingRaw ? (JSON.parse(existingRaw) as Record<string, unknown>) : { email };
        await kv.put(
          `waitlist:${email}`,
          JSON.stringify({ ...existing, currentTracker, updatedAt: new Date().toISOString() }),
        );
      } catch (err) {
        console.error('WAITLIST_KV tracker update failed:', err);
        return c.json({ ok: false, error: 'Could not update tracker preference.' }, 503);
      }
    }

    return c.json({ ok: true, currentTracker });
  });

  return app;
}
