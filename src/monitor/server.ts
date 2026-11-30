/**
 * GymBro Real-Time Founder Orchestrator & Mission Control Server
 * (Zero external dependencies — Node 24 native TypeScript)
 *
 * Features:
 * - Dependency-aware DAG across 4 Stage-Gates x 24 steps (Done / Ready Now / Blocked)
 * - Background Scheduler (15s auto-audit + instant fs.watch) that rechecks workspace files & Git
 * - Auto-syncs the live status block inside docs/EXECUTION_PLAYBOOK.md whenever state changes
 * - Streams real-time updates + activity log over SSE to http://localhost:4310
 */

import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const PORT = Number(process.env['GYMBRO_MONITOR_PORT'] ?? 4310);
const AUDIT_INTERVAL_MS = 15_000;
const PROGRESS_FILE = path.join(ROOT_DIR, 'docs', 'progress.json');
const PLAYBOOK_FILE = path.join(ROOT_DIR, 'docs', 'EXECUTION_PLAYBOOK.md');
const DASHBOARD_HTML = path.join(__dirname, 'dashboard.html');

interface CheckboxStats {
  total: number;
  done: number;
  items: Array<{ text: string; done: boolean; lineIndex: number }>;
}

interface TestSnapshot {
  status: 'idle' | 'running' | 'pass' | 'fail';
  passed: number;
  failed: number;
  durationMs: number | null;
  lastRunAt: string | null;
  output: string;
}

interface ManualProgress {
  completedStepIds: string[];
  creditsStatus: {
    microsoft: 'not_started' | 'applied' | 'approved';
    aws: 'not_started' | 'applied' | 'approved';
    google: 'not_started' | 'applied' | 'approved';
  };
}

interface OrchestratorEvent {
  time: string;
  kind: 'audit' | 'sync' | 'test' | 'watch' | 'action';
  message: string;
}

const DEFAULT_PROGRESS: ManualProgress = {
  completedStepIds: ['pre-lit', 'pre-engine', 'pre-skills', 'pre-stitch', 'pre-threads'],
  creditsStatus: {
    microsoft: 'not_started',
    aws: 'not_started',
    google: 'not_started',
  },
};

let testSnapshot: TestSnapshot = {
  status: 'idle',
  passed: 0,
  failed: 0,
  durationMs: null,
  lastRunAt: null,
  output: 'Click "Run BME Tests" to verify engine status.',
};

let lastAuditAt: string | null = null;
let nextAuditAt: string = new Date(Date.now() + AUDIT_INTERVAL_MS).toISOString();
let lastPlaybookSyncAt: string | null = null;
let lastSyncedSignature = '';
const activityLog: OrchestratorEvent[] = [];
const sseClients = new Set<http.ServerResponse>();

function logEvent(kind: OrchestratorEvent['kind'], message: string): void {
  activityLog.unshift({ time: new Date().toISOString(), kind, message });
  if (activityLog.length > 25) activityLog.pop();
}

function readManualProgress(): ManualProgress {
  try {
    if (fs.existsSync(PROGRESS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8')) as Partial<ManualProgress>;
      return {
        completedStepIds: parsed.completedStepIds ?? DEFAULT_PROGRESS.completedStepIds,
        creditsStatus: {
          ...DEFAULT_PROGRESS.creditsStatus,
          ...(parsed.creditsStatus ?? {}),
        },
      };
    }
  } catch {
    // default fallback
  }
  return structuredClone(DEFAULT_PROGRESS);
}

function writeManualProgress(data: ManualProgress): void {
  fs.mkdirSync(path.dirname(PROGRESS_FILE), { recursive: true });
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function parseMarkdownCheckboxes(relPath: string): CheckboxStats {
  const full = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(full)) return { total: 0, done: 0, items: [] };
  const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
  const items: CheckboxStats['items'] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    const m = line.match(/^\s*-\s+\[( |x|X)\]\s+(.+)$/);
    if (m?.[1] !== undefined && m[2]) {
      items.push({ done: m[1].toLowerCase() === 'x', text: m[2].trim(), lineIndex: i });
    }
  }
  return { total: items.length, done: items.filter((it) => it.done).length, items };
}

function toggleMarkdownCheckbox(relPath: string, lineIndex: number): boolean {
  const allowed = new Set([
    'docs/product.md',
    'docs/marketing.md',
    'docs/ui-ux.md',
    'docs/startup-credits.md',
  ]);
  if (!allowed.has(relPath)) return false;
  const full = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(full)) return false;
  const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
  const target = lines[lineIndex];
  if (target === undefined) return false;
  if (/^\s*-\s+\[ \]/.test(target)) {
    lines[lineIndex] = target.replace(/^(\s*-\s+)\[ \]/, '$1[x]');
  } else if (/^\s*-\s+\[[xX]\]/.test(target)) {
    lines[lineIndex] = target.replace(/^(\s*-\s+)\[[xX]\]/, '$1[ ]');
  } else {
    return false;
  }
  fs.writeFileSync(full, lines.join('\n'), 'utf8');
  return true;
}

function fileInfo(relPath: string): { exists: boolean; updatedAt: string | null; sizeBytes: number } {
  const full = path.join(ROOT_DIR, relPath);
  try {
    const st = fs.statSync(full);
    return { exists: true, updatedAt: st.mtime.toISOString(), sizeBytes: st.size };
  } catch {
    return { exists: false, updatedAt: null, sizeBytes: 0 };
  }
}

function fileText(relPath: string): string {
  const full = path.join(ROOT_DIR, relPath);
  try {
    return fs.readFileSync(full, 'utf8');
  } catch {
    return '';
  }
}

async function runGit(args: string[]): Promise<string> {
  try {
    const { stdout } = await execFileAsync('git', args, { cwd: ROOT_DIR, timeout: 4000 });
    return stdout.trim();
  } catch {
    return '';
  }
}

function countSkills(): number {
  const dir = path.join(ROOT_DIR, '.agents', 'skills');
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && fs.existsSync(path.join(dir, d.name, 'SKILL.md'))).length;
  } catch {
    return 0;
  }
}

interface RawStep {
  id: string;
  short: string;
  label: string;
  thread: string;
  dependsOn: string[];
  auto: boolean;
  prompt: string;
}

async function buildSnapshot() {
  const manual = readManualProgress();

  const [branch, remoteOut, statusOut, lastCommit] = await Promise.all([
    runGit(['branch', '--show-current']),
    runGit(['remote', '-v']),
    runGit(['status', '--short']),
    runGit(['log', '-n', '1', '--pretty=format:%h|%s|%ci']),
  ]);

  const githubConnected = /origin\s+https?:\/\/|origin\s+git@/i.test(remoteOut);
  const uncommittedCount = statusOut ? statusOut.split(/\r?\n/).filter(Boolean).length : 0;
  const [commitHash = 'none', commitMsg = 'No commits yet', commitDate = ''] = lastCommit.split('|');

  const productMarketingFile = fileInfo('.agents/product-marketing.md');
  const productText = fileText('docs/product.md');
  const marketingText = fileText('docs/marketing.md');
  const uiuxText = fileText('docs/ui-ux.md');

  const pricingLocked =
    /pricing\s+(locked|finalized)/i.test(productText) ||
    (!/Pricing & Tier Draft/i.test(productText) && /##.*Pricing/i.test(productText));
  const channelsLocked =
    /Locked Decision: Top 2/i.test(marketingText) ||
    /-\s+\[x\]\s+Top-2 Channel/i.test(marketingText);
  const calcSpecDone =
    /-\s+\[x\]\s+Calculator(?:\s*\/\s*Blueprint)? funnel spec/i.test(marketingText) ||
    /### Exact Outputs Specification/i.test(marketingText);
  const stitchCalcDone =
    /projects\/\d+/i.test(uiuxText) || /-\s+\[x\]\s+\*\*Sprint 2/i.test(uiuxText);
  const calcCopyDone =
    /-\s+\[x\]\s+(?:Calculator landing copy|Goal-First `\/blueprint` landing copy)/i.test(marketingText) ||
    /## Part 6: Goal-First `\/blueprint`/i.test(marketingText);
  const nextCalcExists =
    fileInfo('src/web/components/BlueprintPage.tsx').exists ||
    fileInfo('src/app/blueprint/page.tsx').exists ||
    fileInfo('app/blueprint/page.tsx').exists ||
    fileInfo('src/app/calculator/page.tsx').exists ||
    fileInfo('app/calculator/page.tsx').exists;
  const socialDone = /-\s+\[x\]\s+First 3 organic/i.test(marketingText);
  const appUxDone = /-\s+\[x\]\s+\*\*Sprint 3/i.test(uiuxText);
  const nextAppExists =
    fileInfo('src/app/app/page.tsx').exists || fileInfo('app/app/page.tsx').exists;
  const dbReady =
    fileInfo('drizzle.config.ts').exists ||
    fileInfo('src/db/schema.ts').exists ||
    fileInfo('src/lib/db.ts').exists;
  const alphaEmailsDone = /-\s+\[x\]\s+3-email Closed Alpha/i.test(marketingText);
  const paywallDone = /-\s+\[x\]\s+\*\*Sprint 5/i.test(uiuxText);
  const launchDone = /-\s+\[x\]\s+7-day Founding Member/i.test(marketingText);

  const docFiles = {
    product: { ...fileInfo('docs/product.md'), checks: parseMarkdownCheckboxes('docs/product.md') },
    marketing: { ...fileInfo('docs/marketing.md'), checks: parseMarkdownCheckboxes('docs/marketing.md') },
    uiux: { ...fileInfo('docs/ui-ux.md'), checks: parseMarkdownCheckboxes('docs/ui-ux.md') },
    architecture: { ...fileInfo('docs/architecture.md'), checks: parseMarkdownCheckboxes('docs/architecture.md') },
    credits: { ...fileInfo('docs/startup-credits.md'), checks: parseMarkdownCheckboxes('docs/startup-credits.md') },
  };

  const autoDone = new Set<string>(manual.completedStepIds);
  if (githubConnected) autoDone.add('s1-github');
  if (productMarketingFile.exists) autoDone.add('s1-positioning');
  if (pricingLocked) autoDone.add('s1-pricing');
  if (channelsLocked) autoDone.add('s1-channels');
  if (calcSpecDone) autoDone.add('s2-spec');
  if (stitchCalcDone) autoDone.add('s2-stitch');
  if (calcCopyDone) autoDone.add('s2-copy');
  if (nextCalcExists) autoDone.add('s2-build');
  if (socialDone) autoDone.add('s2-social');
  if (appUxDone) autoDone.add('s3-ux');
  if (nextAppExists) autoDone.add('s3-app');
  if (dbReady) autoDone.add('s3-db');
  if (alphaEmailsDone) autoDone.add('s3-alpha');
  if (paywallDone) autoDone.add('s4-paywall');
  if (launchDone) autoDone.add('s4-launch');

  const rawGates: Array<{ id: string; short: string; title: string; week: string; steps: RawStep[] }> = [
    {
      id: 'pre',
      short: 'Pre-Sprint',
      title: 'Pre-Sprint: BME Brain & Setup',
      week: 'Done',
      steps: [
        { id: 'pre-lit', short: '21 Papers', label: '21 peer-reviewed Europe PMC papers synthesized', thread: 'Founder HQ', dependsOn: [], auto: true, prompt: 'Completed.' },
        { id: 'pre-engine', short: '5-Pillar Engine', label: '5-pillar BME Engine (Body Goals + Home BW + 14 tests)', thread: 'Code', dependsOn: ['pre-lit'], auto: true, prompt: 'Completed.' },
        { id: 'pre-skills', short: '23 Skills', label: '23 audited workspace skills installed', thread: 'Founder HQ', dependsOn: [], auto: true, prompt: 'Completed.' },
        { id: 'pre-stitch', short: 'Stitch MCP', label: 'Google Stitch MCP connected & verified', thread: 'UI/UX', dependsOn: [], auto: true, prompt: 'Completed.' },
        { id: 'pre-threads', short: '5 Threads', label: '5 dedicated GymBro threads created', thread: 'Founder HQ', dependsOn: [], auto: true, prompt: 'Completed.' },
      ],
    },
    {
      id: 'gate1',
      short: 'Gate 1',
      title: 'Gate 1: Foundation & Positioning',
      week: 'Week 1',
      steps: [
        {
          id: 's1-github',
          short: '1.1 GitHub',
          label: 'Step 1.1: Connect GitHub remote & push main',
          thread: 'Code',
          dependsOn: ['pre-engine'],
          auto: githubConnected,
          prompt: 'Run npm test, commit our latest docs/monitor updates, and push main to origin.',
        },
        {
          id: 's1-positioning',
          short: '1.2 Positioning',
          label: 'Step 1.2: Create .agents/product-marketing.md',
          thread: 'Product',
          dependsOn: ['pre-engine'],
          auto: productMarketingFile.exists,
          prompt: 'Read docs/product.md and use product-marketing to create .agents/product-marketing.md.',
        },
        {
          id: 's1-pricing',
          short: '1.3 Pricing',
          label: 'Step 1.3: Lock Free / Founding / Pro / Coach pricing',
          thread: 'Product',
          dependsOn: ['s1-positioning'],
          auto: pricingLocked,
          prompt: 'Read .agents/product-marketing.md and docs/product.md. Use the pricing skill to finalize our exact Free tier, Founding Member launch offer (100 seats), Pro monthly/annual pricing, and Month-3 Coach tier. Update docs/product.md and rename the section to "## Pricing Locked".',
        },
        {
          id: 's1-channels',
          short: '1.4 Channels',
          label: 'Step 1.4: Pick top 2 acquisition channels',
          thread: 'Marketing',
          dependsOn: ['s1-positioning'],
          auto: channelsLocked,
          prompt: 'Read .agents/product-marketing.md and use acquisition-channel-advisor + growth-loops to lock our top 2 channels in docs/marketing.md.',
        },
      ],
    },
    {
      id: 'gate2',
      short: 'Gate 2',
      title: 'Gate 2: 15-Sec Body-Goal Blueprint & Waitlist',
      week: 'Week 2',
      steps: [
        {
          id: 's2-spec',
          short: '2.1 Blueprint Spec',
          label: 'Step 2.1: Spec 15-Sec Body-Goal Blueprint Funnel',
          thread: 'Marketing',
          dependsOn: ['s1-channels'],
          auto: calcSpecDone,
          prompt: 'Use free-tools to spec the 15-sec Goal-First Body-Goal Blueprint in docs/marketing.md.',
        },
        {
          id: 's2-stitch',
          short: '2.2 Stitch UI',
          label: 'Step 2.2: Design Blueprint & Card in Stitch (14395659820669152829)',
          thread: 'UI/UX',
          dependsOn: ['s2-spec'],
          auto: stitchCalcDone,
          prompt: 'Clean Goal-First Stitch workspace live at https://stitch.withgoogle.com/projects/14395659820669152829.',
        },
        {
          id: 's2-copy',
          short: '2.3 CRO Copy',
          label: 'Step 2.3: Write Goal-First landing & waitlist copy (CRO)',
          thread: 'Marketing',
          dependsOn: ['s2-stitch', 's1-pricing'],
          auto: calcCopyDone,
          prompt: 'Read .agents/product-marketing.md, docs/marketing.md, and docs/ui-ux.md. Use copywriting and cro to polish our Goal-First /blueprint landing headlines, 1-tap Squat Feel labels, Blueprint Card copy, non-medical disclaimer, and Founding Beta waitlist CTA.',
        },
        {
          id: 's2-build',
          short: '2.4 Deploy $0',
          label: 'Step 2.4: Build & deploy /blueprint PWA on Cloudflare ($0)',
          thread: 'Code',
          dependsOn: ['s2-stitch', 's2-copy'],
          auto: nextCalcExists,
          prompt: 'Read docs/ui-ux.md, docs/marketing.md, and docs/architecture.md (and inspect our clean Stitch screens in projects/14395659820669152829). Using ponytail and vercel-react-best-practices, scaffold Next.js App Router + Tailwind PWA for Cloudflare Pages ($0/mo) importing anthropometryFromFeel, analyzeAnthropometry, evaluateMovementImpact, BODY_GOAL_PROFILES, and isExerciseAvailable directly from src/engine/. Build /blueprint (with /calculator redirect) in Swiss Athletic Blueprint style using MIT body-highlighter (NEVER hand-code anatomical SVG blobs!), Weekly Muscle Targets, Top 3 Moves + Smart Swap, 20-Min Rescue preview, 1080x1350 PNG download, Copy Plan, and waitlist signup. Verify npm test + build, then push.',
        },
        {
          id: 's2-social',
          short: '2.5 Reddit Launch',
          label: 'Step 2.5: Post first 3 Goal-First Reddit breakdowns',
          thread: 'Marketing',
          dependsOn: ['s2-build'],
          auto: socialDone,
          prompt: 'Read .agents/product-marketing.md and docs/marketing.md. Use social to draft our first 3 Goal-First Reddit posts (r/Fitness, r/naturalbodybuilding, r/bodyweightfitness, r/homegym, r/weightroom) linking naturally to our live /blueprint URL.',
        },
      ],
    },
    {
      id: 'gate3',
      short: 'Gate 3',
      title: 'Gate 3: 5-Sec Notepad MVP & Closed Alpha',
      week: 'Weeks 3–4',
      steps: [
        {
          id: 's3-ux',
          short: '3.1 App UX',
          label: 'Step 3.1: Finalize 15s onboarding + Rescue & Joint Drawer in Stitch',
          thread: 'UI/UX',
          dependsOn: ['s2-stitch'],
          auto: appUxDone,
          prompt: 'Read docs/product.md and docs/ui-ux.md. In clean Stitch project projects/14395659820669152829 (design system assets/7c87df2a76e9426288a268b91564730f; core /app Notepad screen e73eb507274b40cabbf698dfff740977 is already done!), use onboarding + ui-ux-pro-max + Stitch MCP to design the remaining 2 screens: 15-sec zero-tape-measure onboarding and 20-Min Rescue Mode + collapsible Joint Care & Science Details drawer (MIT body-highlighter, zero hand-coded SVG blobs). Save IDs to docs/ui-ux.md and check off Sprint 3.',
        },
        {
          id: 's3-app',
          short: '3.2 Build /app',
          label: 'Step 3.2: Build /app 5-Sec Notepad wired to GymBroEngine',
          thread: 'Code',
          dependsOn: ['s2-build', 's3-ux'],
          auto: nextAppExists,
          prompt: 'Read docs/ui-ux.md and docs/architecture.md (Stitch screen e73eb507274b40cabbf698dfff740977). Using ponytail and vercel-react-best-practices, build /app wired directly to GymBroEngine (src/engine/index.ts): 15-sec zero-tape-measure onboarding (anthropometryFromFeel), 5-sec notepad logger with plain-English next-set tip, live MIT body-highlighter Weekly Muscle Map + Goal Progress Bars, 1-tap 20-Min Rescue Mode, and collapsible Joint Care & Science Details drawer.',
        },
        {
          id: 's3-db',
          short: '3.3 Neon + Auth',
          label: 'Step 3.3: Add Neon Postgres + Better Auth ($0)',
          thread: 'Code',
          dependsOn: ['s3-app'],
          auto: dbReady,
          prompt: 'Use ponytail and vercel-react-best-practices to add Neon Postgres (Drizzle ORM) + Better Auth (Google/magic link) + offline localStorage queue. Update docs/architecture.md.',
        },
        {
          id: 's3-audit',
          short: '3.4 Audit',
          label: 'Step 3.4: Run ponytail-audit & ship alpha build',
          thread: 'Code',
          dependsOn: ['s3-db'],
          auto: false,
          prompt: 'Run ponytail-audit across the entire repo, fix all high/medium bugs and auth/SQL issues, verify npm test + build, and push to production.',
        },
        {
          id: 's3-alpha',
          short: '3.5 20 Alphas',
          label: 'Step 3.5: Onboard 20–30 waitlist alpha lifters',
          thread: 'Marketing',
          dependsOn: ['s3-audit', 's2-social'],
          auto: alphaEmailsDone,
          prompt: 'Use emails to write our 3-email Closed Alpha invite & Day-3/Day-7 feedback sequence in docs/marketing.md, and use metrics-dashboard in Product to lock our 5 alpha KPIs.',
        },
      ],
    },
    {
      id: 'gate4',
      short: 'Gate 4',
      title: 'Gate 4: Payments & First Revenue',
      week: 'Weeks 5–8',
      steps: [
        {
          id: 's4-paywall',
          short: '4.1 Paywalls',
          label: 'Step 4.1: Design contextual Pro upgrade triggers',
          thread: 'Product',
          dependsOn: ['s1-pricing', 's3-alpha'],
          auto: paywallDone,
          prompt: 'Use paywalls, cro, and copywriting to design contextual Pro upgrade screens triggered after real value moments. Save to docs/product.md.',
        },
        {
          id: 's4-checkout',
          short: '4.2 Checkout',
          label: 'Step 4.2: Wire Lemon Squeezy + Strong/Hevy CSV import',
          thread: 'Code',
          dependsOn: ['s4-paywall', 's3-db'],
          auto: false,
          prompt: 'Use ponytail + vercel-react-best-practices to wire Lemon Squeezy checkout + verified webhook updating Neon Postgres, plus 1-click Strong/Hevy CSV importer replaying history into GymBroEngine.',
        },
        {
          id: 's4-launch',
          short: '4.3 Launch $',
          label: 'Step 4.3: Execute 7-day Founding Member Launch',
          thread: 'Marketing',
          dependsOn: ['s4-checkout'],
          auto: launchDone,
          prompt: 'Use launch, emails, and social to run our 7-day Founding Member Launch (100 seats at $29/yr or $49 lifetime) across waitlist, alpha users, Product Hunt, and Reddit.',
        },
        {
          id: 's4-digest',
          short: '4.4 Digest',
          label: 'Step 4.4: Launch Weekly BME Digest + debt cleanup',
          thread: 'Code',
          dependsOn: ['s4-launch'],
          auto: false,
          prompt: 'Run ponytail-debt, fix top Founding Member issues, and ship the Weekly BME Digest email cron via Cloudflare Cron Trigger + Resend.',
        },
        {
          id: 's4-coach',
          short: '4.5 Coaches',
          label: 'Step 4.5: Pitch first 20 coaches for Coach Beta ($39/mo)',
          thread: 'Product',
          dependsOn: ['s4-launch'],
          auto: false,
          prompt: 'Use pricing, growth-loops, and copywriting to craft the GymBro Coach Beta offer ($39/mo up to 20 clients) and pitch 20 online coaches.',
        },
      ],
    },
  ];

  // Build label lookup for dependency explanations
  const labelById = new Map<string, string>();
  for (const g of rawGates) {
    for (const s of g.steps) labelById.set(s.id, s.short);
  }

  const gates = rawGates.map((g) => {
    const steps = g.steps.map((s) => {
      const done = autoDone.has(s.id);
      const missingDeps = s.dependsOn.filter((d) => !autoDone.has(d));
      const status: 'done' | 'ready' | 'blocked' = done
        ? 'done'
        : missingDeps.length === 0
          ? 'ready'
          : 'blocked';
      return {
        ...s,
        done,
        status,
        blockedBy: missingDeps.map((d) => labelById.get(d) ?? d),
      };
    });
    const doneCount = steps.filter((s) => s.done).length;
    const readyCount = steps.filter((s) => s.status === 'ready').length;
    return {
      ...g,
      steps,
      doneCount,
      readyCount,
      totalCount: steps.length,
      pct: Math.round((doneCount / steps.length) * 100),
    };
  });

  const allStepsFlat = gates.flatMap((g) => g.steps);
  const readyNow = allStepsFlat.filter((s) => s.status === 'ready');
  const nextUpcoming = allStepsFlat.filter((s) => s.status === 'blocked').slice(0, 4);
  const currentGate = gates.find((g) => g.doneCount < g.totalCount) ?? gates[gates.length - 1]!;
  const headingGate =
    gates[gates.findIndex((g) => g.id === currentGate.id) + 1] ?? currentGate;

  const nextStepFor = (threadLabel: string, fallback: string): string => {
    const ready = allStepsFlat.find((s) => s.thread === threadLabel && s.status === 'ready');
    if (ready) return `READY NOW — ${ready.label}`;
    const pending = allStepsFlat.find((s) => s.thread === threadLabel && !s.done);
    if (pending) return `Waiting on ${pending.blockedBy.join(', ')} -> ${pending.short}`;
    return fallback;
  };

  const totalSteps = gates.reduce((acc, g) => acc + g.totalCount, 0);
  const doneSteps = gates.reduce((acc, g) => acc + g.doneCount, 0);

  const threads = [
    {
      name: 'GymBro — Product',
      id: '41054880-3460-4704-9d96-256b9f27addb',
      doc: 'docs/product.md',
      updatedAt: docFiles.product.updatedAt,
      checksDone: docFiles.product.checks.done,
      checksTotal: docFiles.product.checks.total,
      nextAction: nextStepFor('Product', 'All planned Product steps complete!'),
    },
    {
      name: 'GymBro — Marketing',
      id: 'e946cecf-6d50-4c87-ae35-871c72e0ddd5',
      doc: 'docs/marketing.md',
      updatedAt: docFiles.marketing.updatedAt,
      checksDone: docFiles.marketing.checks.done,
      checksTotal: docFiles.marketing.checks.total,
      nextAction: nextStepFor('Marketing', 'All planned Marketing steps complete!'),
    },
    {
      name: 'GymBro — UI/UX',
      id: '292623e2-fd99-4628-b2a4-51b29635df5c',
      doc: 'docs/ui-ux.md',
      updatedAt: docFiles.uiux.updatedAt,
      checksDone: docFiles.uiux.checks.done,
      checksTotal: docFiles.uiux.checks.total,
      nextAction: nextStepFor('UI/UX', 'All planned UI/UX steps complete!'),
    },
    {
      name: 'GymBro — Code',
      id: '5a5e2b69-bd99-49a0-ac9b-16bd4b31b0d1',
      doc: 'docs/architecture.md',
      updatedAt: docFiles.architecture.updatedAt,
      checksDone: docFiles.architecture.checks.done,
      checksTotal: docFiles.architecture.checks.total,
      nextAction: nextStepFor('Code', 'All planned Code steps complete!'),
    },
    {
      name: 'GymBro — Startup Credits',
      id: '930998b8-6c4b-47d5-b64b-7fc6c7c2d8df',
      doc: 'docs/startup-credits.md',
      updatedAt: docFiles.credits.updatedAt,
      checksDone: docFiles.credits.checks.done,
      checksTotal: docFiles.credits.checks.total,
      nextAction:
        manual.creditsStatus.microsoft === 'not_started'
          ? 'READY NOW — Apply to Microsoft Founders Hub ($1,000 L1 in Incognito)'
          : manual.creditsStatus.aws === 'not_started'
            ? 'Next after Step 2.4 — Apply to AWS Activate Founders ($1,000)'
            : 'Next after Step 3.2 — Apply to Google Cloud Start ($2,000)',
    },
  ];

  const creditsPotential =
    (manual.creditsStatus.microsoft === 'approved' ? 1000 : 0) +
    (manual.creditsStatus.aws === 'approved' ? 1000 : 0) +
    (manual.creditsStatus.google === 'approved' ? 2000 : 0);

  return {
    timestamp: new Date().toISOString(),
    overallPct: Math.round((doneSteps / Math.max(totalSteps, 1)) * 100),
    doneSteps,
    totalSteps,
    orchestrator: {
      currentGateTitle: currentGate.title,
      headingGateTitle: headingGate.title,
      readyNow,
      nextUpcoming,
      lastAuditAt,
      nextAuditAt,
      lastPlaybookSyncAt,
      auditIntervalSec: Math.round(AUDIT_INTERVAL_MS / 1000),
      activityLog: activityLog.slice(0, 12),
    },
    repo: {
      branch: branch || 'main',
      githubConnected,
      uncommittedCount,
      commitHash,
      commitMsg,
      commitDate,
      skillsCount: countSkills(),
      productMarketingReady: productMarketingFile.exists,
      stack: '$0 Commercial (Cloudflare + Neon + Better Auth)',
    },
    tests: testSnapshot,
    gates,
    threads,
    credits: {
      status: manual.creditsStatus,
      approvedUsd: creditsPotential,
      targetUsd: 4000,
      checklist: docFiles.credits.checks,
    },
  };
}

/**
 * Automatically updates the <!-- ORCHESTRATOR_STATUS_START --> block inside docs/EXECUTION_PLAYBOOK.md
 * whenever completion state changes so the playbook & web dashboard are always 100% in sync.
 */
function syncPlaybookFile(snap: Awaited<ReturnType<typeof buildSnapshot>>, force = false): boolean {
  if (!fs.existsSync(PLAYBOOK_FILE)) return false;
  const sig = `${snap.doneSteps}/${snap.totalSteps}|${snap.orchestrator.readyNow.map((s) => s.id).join(',')}|${snap.repo.githubConnected}`;
  if (!force && sig === lastSyncedSignature) return false;

  const content = fs.readFileSync(PLAYBOOK_FILE, 'utf8');
  const startMarker = '<!-- ORCHESTRATOR_STATUS_START -->';
  const endMarker = '<!-- ORCHESTRATOR_STATUS_END -->';
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) return false;

  const readyLines =
    snap.orchestrator.readyNow.length > 0
      ? snap.orchestrator.readyNow
          .map((s) => `> - 👉 **READY NOW (${s.thread}):** ${s.label}`)
          .join('\n')
      : '> - 🎉 **All roadmap milestones complete!**';

  const nextLines = snap.orchestrator.nextUpcoming
    .slice(0, 3)
    .map((s) => `> - ⏭️ **Up Next (${s.thread}):** ${s.short} *(waiting on ${s.blockedBy.join(', ')})*`)
    .join('\n');

  const block = [
    startMarker,
    `> **LIVE ORCHESTRATOR STATUS — ${snap.overallPct}% (${snap.doneSteps}/${snap.totalSteps} Complete) • Synced ${new Date().toLocaleString()}**`,
    `> - 📍 **Where We Are:** ${snap.orchestrator.currentGateTitle}`,
    `> - 🎯 **Where We're Heading:** ${snap.orchestrator.headingGateTitle}`,
    readyLines,
    nextLines,
    endMarker,
  ]
    .filter(Boolean)
    .join('\n');

  const updated = content.slice(0, startIdx) + block + content.slice(endIdx + endMarker.length);
  if (updated !== content) {
    fs.writeFileSync(PLAYBOOK_FILE, updated, 'utf8');
    lastPlaybookSyncAt = new Date().toISOString();
    lastSyncedSignature = sig;
    logEvent('sync', `Auto-synced docs/EXECUTION_PLAYBOOK.md (${snap.doneSteps}/${snap.totalSteps}, ${snap.overallPct}%)`);
    return true;
  }
  lastSyncedSignature = sig;
  return false;
}

async function runAuditAndBroadcast(reason: string, forcePlaybookSync = false): Promise<Awaited<ReturnType<typeof buildSnapshot>>> {
  lastAuditAt = new Date().toISOString();
  nextAuditAt = new Date(Date.now() + AUDIT_INTERVAL_MS).toISOString();
  const snap = await buildSnapshot();
  const synced = syncPlaybookFile(snap, forcePlaybookSync);
  if (reason !== 'heartbeat' || synced) {
    logEvent('audit', `Audit (${reason}): ${snap.doneSteps}/${snap.totalSteps} done, ${snap.orchestrator.readyNow.length} ready now`);
  }
  const finalSnap = synced ? await buildSnapshot() : snap;
  if (sseClients.size > 0) {
    const payload = `data: ${JSON.stringify(finalSnap)}\n\n`;
    for (const res of sseClients) res.write(payload);
  }
  return finalSnap;
}

async function runTestsNow(): Promise<TestSnapshot> {
  testSnapshot = { ...testSnapshot, status: 'running' };
  await runAuditAndBroadcast('tests-start');
  const started = Date.now();
  try {
    const { stdout, stderr } = await execFileAsync(
      process.execPath,
      [
        '--test',
        path.join(ROOT_DIR, 'src', 'tests', 'engine.test.ts'),
        path.join(ROOT_DIR, 'src', 'tests', 'blueprint_api.test.ts'),
      ],
      { cwd: ROOT_DIR, timeout: 15000 },
    );
    const combined = `${stdout}\n${stderr}`.trim();
    const passMatch = combined.match(/pass\s+(\d+)/i);
    const failMatch = combined.match(/fail\s+(\d+)/i);
    testSnapshot = {
      status: Number(failMatch?.[1] ?? 0) === 0 ? 'pass' : 'fail',
      passed: Number(passMatch?.[1] ?? 0),
      failed: Number(failMatch?.[1] ?? 0),
      durationMs: Date.now() - started,
      lastRunAt: new Date().toISOString(),
      output: combined.slice(-1500),
    };
    logEvent('test', `BME Engine tests: ${testSnapshot.passed}/${testSnapshot.passed + testSnapshot.failed} ${testSnapshot.status.toUpperCase()} (${testSnapshot.durationMs}ms)`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    testSnapshot = {
      status: 'fail',
      passed: 0,
      failed: 1,
      durationMs: Date.now() - started,
      lastRunAt: new Date().toISOString(),
      output: msg.slice(-1500),
    };
    logEvent('test', 'BME Engine tests FAILED');
  }
  await runAuditAndBroadcast('tests-done');
  return testSnapshot;
}

function readJsonBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += String(chunk);
      if (body.length > 32_768) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try {
        resolve(body ? (JSON.parse(body) as Record<string, unknown>) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/') {
    const html = fs.readFileSync(DASHBOARD_HTML, 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/state') {
    const snap = await buildSnapshot();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(snap));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    sseClients.add(res);
    const snap = await buildSnapshot();
    res.write(`data: ${JSON.stringify(snap)}\n\n`);
    req.on('close', () => {
      sseClients.delete(res);
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/sync-playbook') {
    const snap = await runAuditAndBroadcast('manual-sync', true);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, overallPct: snap.overallPct }));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/toggle-step') {
    try {
      const body = await readJsonBody(req);
      const stepId = String(body['stepId'] ?? '');
      if (stepId) {
        const manual = readManualProgress();
        const set = new Set(manual.completedStepIds);
        if (set.has(stepId)) set.delete(stepId);
        else set.add(stepId);
        manual.completedStepIds = [...set];
        writeManualProgress(manual);
        logEvent('action', `Toggled milestone "${stepId}"`);
        await runAuditAndBroadcast('toggle-step', true);
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    } catch {
      res.writeHead(400);
      res.end('Bad Request');
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/credit-status') {
    try {
      const body = await readJsonBody(req);
      const provider = String(body['provider'] ?? '') as keyof ManualProgress['creditsStatus'];
      const status = String(body['status'] ?? '') as ManualProgress['creditsStatus'][keyof ManualProgress['creditsStatus']];
      if (
        ['microsoft', 'aws', 'google'].includes(provider) &&
        ['not_started', 'applied', 'approved'].includes(status)
      ) {
        const manual = readManualProgress();
        manual.creditsStatus[provider] = status;
        writeManualProgress(manual);
        logEvent('action', `Updated ${provider} credit status -> ${status}`);
        await runAuditAndBroadcast('credit-status');
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    } catch {
      res.writeHead(400);
      res.end('Bad Request');
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/toggle-doc-check') {
    try {
      const body = await readJsonBody(req);
      const relPath = String(body['relPath'] ?? '');
      const lineIndex = Number(body['lineIndex'] ?? -1);
      const ok = toggleMarkdownCheckbox(relPath, lineIndex);
      if (ok) {
        logEvent('action', `Updated checkbox in ${relPath}`);
        await runAuditAndBroadcast('doc-check');
      }
      res.writeHead(ok ? 200 : 400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok }));
    } catch {
      res.writeHead(400);
      res.end('Bad Request');
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/run-tests') {
    const result = await runTestsNow();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result));
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

// Watch docs/, .agents/, and src/ for instant real-time re-audit (ignoring self-writes to EXECUTION_PLAYBOOK.md)
let debounceTimer: NodeJS.Timeout | null = null;
function scheduleWatchAudit(changedFile: string) {
  if (changedFile.includes('EXECUTION_PLAYBOOK.md') || changedFile.includes('progress.json')) return;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    logEvent('watch', `Detected change in ${changedFile}`);
    void runAuditAndBroadcast(`watch:${changedFile}`);
  }, 400);
}

for (const rel of ['docs', '.agents', 'src/engine']) {
  const target = path.join(ROOT_DIR, rel);
  if (fs.existsSync(target)) {
    try {
      fs.watch(target, { recursive: true }, (_ev, filename) => {
        scheduleWatchAudit(filename ? `${rel}/${filename}` : rel);
      });
    } catch {
      // scheduler handles polling fallback
    }
  }
}

// Built-in Orchestrator Scheduler (auto-audits & syncs playbook every 15s)
setInterval(() => {
  void runAuditAndBroadcast('heartbeat');
}, AUDIT_INTERVAL_MS);

server.listen(PORT, '127.0.0.1', () => {
  console.log(`GymBro Real-Time Orchestrator live at http://localhost:${PORT}`);
  void runAuditAndBroadcast('startup', true).then(() => runTestsNow());
});
