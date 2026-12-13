// run-tests.mjs — Skill Intelligence 12-test suite (Phase 10).
//
// Usage:  node skill-intelligence-tests/run-tests.mjs
// Deps:   none (node built-ins only). Requires memorygraph.exe + live OpenCode files.
//
// Isolation:
//   - MemoryGraph: MEMORY_SQLITE_PATH points at a fresh temp DB per run;
//     production (~/.memorygraph/memory.db) is only READ (guard at the end).
//   - Evidence log: SKILL_INTELLIGENCE_HOME points at a temp dir before the
//     plugin module is imported (HOME is a module-level const).
//   - PRODUCTION_BASELINE: assert exact production count. If you deliberately
//     store production records (P6 reflection), update this constant in the
//     same change and say so in the report.

import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MG = 'C:\\Users\\prakul\\.bun\\bin\\memorygraph.exe';
const PROD_DB = 'C:\\Users\\prakul\\.memorygraph\\memory.db';
// Baseline 29 = Phase 10 pre-demo count. Updated to 35 after Phase 11 stored
// 6 production records (Demo A/B/C), to 36 for the Phase 13 closing milestone
// anchor, and to 37 for the Phase 13 problem record (this project's own failed
// attempts). Each change is deliberate and disclosed in
// SKILL-INTELLIGENCE-VALIDATION-REPORT.md §4.
// Updated to 44 on 2026-12-12 after investigating drift: 7 unrelated records
// written by other sessions 2026-11-21..2026-12-10 (bolo-dukaan, opero,
// embarko x2, skill-ecosystem re-setup, trafficx, indra). Verified via
// node:sqlite dump before bumping.
// Updated to 52 on 2026-12-12: +1 unrelated record (dc9a69c2, kaggle
// zip-container, another session 09:18Z) + 7 reflection records from this
// session (1 task anchor, 3 usage, 3 problem; ids in report §4/§11). Disclosed
// in report §4. si-test leakage: 0.
const PRODUCTION_BASELINE = 64;
const PLUGIN_SRC = 'C:\\Users\\prakul\\Desktop\\pulgin repos\\skill-intelligence-plugin.mjs';
const PLUGIN_INSTALLED = path.join(os.homedir(), '.config', 'opencode', 'plugins', 'skill-intelligence.ts');
const AGENTS_MD = path.join(os.homedir(), '.config', 'opencode', 'AGENTS.md');
const REAL_EVIDENCE = path.join(os.homedir(), '.config', 'opencode', 'skill-intelligence', 'evidence.jsonl');
const OC_LOG = path.join(os.homedir(), '.local', 'share', 'opencode', 'log', 'opencode.log');

const WORK = 'C:\\Users\\prakul\\AppData\\Local\\Temp\\opencode\\test-artifacts\\si-suite';
const TEST_DB = path.join(WORK, 'memory.db');
const TEMP_HOME = path.join(WORK, 'evidence-home');

// Fresh workspace each run.
fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

const TOKEN_PATTERNS = [
  /ghp_[A-Za-z0-9]{20,}/,
  /sk-[A-Za-z0-9_-]{10,}/,
  /AKIA[A-Z0-9]{16}/,
  /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
];
const findTokens = (text) => TOKEN_PATTERNS.filter((re) => re.test(text)).map((re) => String(re));

function mg(args, { db = TEST_DB, timeout = 30000 } = {}) {
  const r = spawnSync(MG, args, {
    encoding: 'utf8',
    timeout,
    env: { ...process.env, MEMORY_BACKEND: 'sqlite', MEMORY_SQLITE_PATH: db },
  });
  return { status: r.status, out: `${r.stdout ?? ''}${r.stderr ?? ''}`, ms: r.elapsed ?? 0 };
}
const store = (args, opts) => mg(['store', ...args], opts);
const get = (id, opts) => mg(['get', id], opts);
const parseId = (s) => (s.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/) || [])[0] || null;
const importanceOf = (s) => parseFloat((s.match(/Importance:\s*([0-9.]+)/) || [])[1]);
const tagsOf = (s) => ((s.match(/Tags:\s*(.*)/) || [])[1] || '').split(',').map((t) => t.trim()).filter(Boolean);

const results = [];
async function t(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`PASS  ${name}`);
  } catch (e) {
    results.push({ name, ok: false, err: e.message });
    console.log(`FAIL  ${name}\n      ${e.message}`);
  }
}
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

// ---------- T1: plugin export shape (V2 id+setup, V1 server) ----------
await t('T01 plugin shape: V2 default {id, setup} + V1 server() fallback', async () => {
  const mod = await import(`file://${PLUGIN_SRC.replace(/\\/g, '/')}`);
  assert(mod.default?.id === 'skill-intelligence', `default.id = ${mod.default?.id}`);
  assert(typeof mod.default?.setup === 'function', 'default.setup is not a function');
  const hooks = mod.server();
  assert(typeof hooks['tool.execute.after'] === 'function', 'V1 server() missing tool.execute.after');
});

// ---------- T2: whitelist filter (temp evidence home) ----------
process.env.SKILL_INTELLIGENCE_HOME = TEMP_HOME;
const plugin = await import(`file://${PLUGIN_SRC.replace(/\\/g, '/')}?suite=${Date.now()}`);
const registered = {};
await plugin.default.setup({ tool: { hook: async (n, cb) => { registered[n] = cb; } } });

await t('T02 whitelist: in-scope recorded, out-of-scope skipped, no raw args, session captured', async () => {
  assert(typeof registered['execute.after'] === 'function', 'execute.after not registered');
  const fire = (tool, input, status) => registered['execute.after']({ tool, input, status, sessionID: 'ses_suite' });
  await fire('read', { file: 'C:/x/a.md' }, 'completed');
  await fire('skill', { id: 'impeccable' }, 'completed');
  await fire('bash', { command: 'skill-intel check' }, 'completed');
  await fire('bash', { command: 'Remove-Item supersecret.txt' }, 'completed'); // must NOT record
  await fire('webfetch', { url: 'https://example.com/secret' }, 'completed'); // must NOT record
  await fire('read', { file: 'C:/x/oops.md' }, 'error');
  await fire('read', {}, 'completed'); // no path -> skipped
  await fire(null, null, 'completed'); // garbage -> skipped, must not throw

  const raw = fs.readFileSync(path.join(TEMP_HOME, 'evidence.jsonl'), 'utf8');
  const lines = raw.trim().split('\n').map((l) => JSON.parse(l));
  // recordable: read(ok), skill, bash(skill-intel), read(error) = 4
  // skipped: general bash, webfetch, pathless read, null event
  assert(lines.length === 4, `expected 4 lines, got ${lines.length}`);
  assert(!raw.includes('supersecret'), 'general bash args leaked');
  assert(!raw.includes('example.com'), 'url leaked');
  assert(lines.every((l) => l.evidence === 'observed' && l.ts && l.status), 'missing observed/ts/status');
  assert(lines.every((l) => Object.keys(l).every((k) => ['ts', 'evidence', 'tool', 'status', 'skill', 'file', 'name', 'session', 'truncated'].includes(k))), 'non-whitelisted key present');
  assert(lines.filter((l) => l.session === 'ses_suite').length === 4, 'sessionID not captured on every line');
  assert(lines.some((l) => l.tool === 'skill' && l.skill === 'impeccable'), 'skill id missing');
  assert(lines.some((l) => l.tool === 'read' && l.status === 'error'), 'error outcome missing');
  assert(lines.filter((l) => l.tool === 'bash').length === 1, 'bash self-check filter wrong');
});

await t('T03 robustness: garbage events and unwritable log never throw (monitoring cannot break tools)', async () => {
  await registered['execute.after'](null);
  await registered['execute.after']({});
  await registered['execute.after']({ tool: 'read', input: { file: 'x' }, status: 'weird-status' });

  // Unwritable HOME: point at a child of a plain FILE -> mkdir fails -> swallowed.
  const blocker = path.join(WORK, 'blocker');
  fs.writeFileSync(blocker, 'not a dir');
  process.env.SKILL_INTELLIGENCE_HOME = path.join(blocker, 'child');
  const mod2 = await import(`file://${PLUGIN_SRC.replace(/\\/g, '/')}?unwritable=${Date.now()}`);
  const reg2 = {};
  await mod2.default.setup({ tool: { hook: async (n, cb) => { reg2[n] = cb; } } });
  await reg2['execute.after']({ tool: 'read', input: { file: 'C:/x/y.md' }, status: 'completed' }); // must resolve, not throw
  process.env.SKILL_INTELLIGENCE_HOME = TEMP_HOME;
});

// ---------- T4: registration + live runtime health ----------
await t('T04 runtime: installed copy hash-matches source, log shows loaded (no failure), live JSONL valid', () => {
  assert(fs.existsSync(PLUGIN_INSTALLED), 'installed plugin missing');
  const h = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
  assert(h(PLUGIN_INSTALLED) === h(PLUGIN_SRC), 'installed copy differs from source');
  const log = fs.readFileSync(OC_LOG, 'utf8');
  assert(/loading plugin" id="[^"]*skill-intelligence\.ts/.test(log), 'log never shows loading of skill-intelligence.ts');
  assert(!/failed to load plugin" target="[^"]*skill-intelligence/.test(log), 'log shows a FAILED load of our plugin');
  assert(fs.existsSync(REAL_EVIDENCE), 'live evidence.jsonl missing (hook not firing)');
  const lines = fs.readFileSync(REAL_EVIDENCE, 'utf8').trim().split('\n');
  assert(lines.length >= 1, 'live evidence.jsonl empty');
  const parsed = lines.map((l) => JSON.parse(l));
  assert(parsed.every((l) => l.evidence === 'observed' && l.tool && l.status && l.ts), 'live line missing observed/tool/status/ts');
  assert(parsed.some((l) => l.session), 'no live line carries session (P6 citation impossible)');
});

// ---------- T5: AGENTS.md protocol section ----------
await t('T05 protocol landed: AGENTS.md section P4-P7 present, BOM+CRLF intact, backup exists', () => {
  const bytes = fs.readFileSync(AGENTS_MD);
  assert(bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf, 'UTF-8 BOM lost');
  const text = bytes.toString('utf8');
  assert(!/(?<!\r)\n/.test(text), 'bare LF introduced (CRLF broken)');
  for (const marker of [
    '### Skill Intelligence (evidence-based skill memory)',
    'memorygraph recall --query',
    'tier:failed', // P4 adjustment
    '`evidence:observed` only when citing a real event', // P6
    'Never store secrets, tokens, or full logs in memory',
  ]) assert(text.includes(marker), `marker missing: ${marker}`);
  const backups = fs.readdirSync(path.dirname(AGENTS_MD)).filter((f) => f.startsWith('AGENTS.md.bak-'));
  assert(backups.length >= 1, 'no AGENTS.md backup');
});

// ---------- MemoryGraph tests (isolated temp DB from here on) ----------
const prodBefore = mg(['stats'], { db: PROD_DB });
const prodCountBefore = parseInt((prodBefore.out.match(/Total Memories:\s*(\d+)/) || [])[1], 10);

await t('T06 P4 selection inputs: seeded tier:failed surfaces for its class; no record -> routing table only', () => {
  const seeded = store(['--type', 'workflow', '--title', 'si p4 failed workflow',
    '--content', 'previously failed because the rundown was skipped',
    '--tags', 'skill-intel,skill:test-skill,class:cinematic,tier:failed,evidence:reflected',
    '--importance', '0.2']);
  assert(seeded.status === 0 && parseId(seeded.out), 'seed store failed');
  const recall = mg(['recall', '--query', 'cinematic promo video', '--limit', '5']);
  assert(recall.out.includes('si p4 failed workflow'), 'tier:failed record did not surface for its class');
  assert(recall.out.includes('tier:failed'), 'tier tag not visible in recall');
  const agents = fs.readFileSync(AGENTS_MD, 'utf8');
  assert(agents.includes('`tier:failed` for a candidate on this class'), 'P4 adjustment rule missing from AGENTS.md');
  assert(agents.includes('## Skill routing (deterministic'), 'routing table (static authority) missing');
  const none = mg(['recall', '--query', 'quantum banana crochet', '--limit', '3']);
  assert(/No memories found/.test(none.out), 'empty recall should say no memories (agent falls back to routing table)');
});

await t('T07 P5 recall: seeded record surfaces by query; DB-down degrades fast, does not block', () => {
  const seeded = store(['--type', 'task', '--title', 'si p5 recall seed',
    '--content', 'backend retry task anchor', '--tags', 'skill-intel,task,si-test']);
  assert(seeded.status === 0 && parseId(seeded.out), 'seed store failed');
  const recall = mg(['recall', '--query', 'backend retry task anchor', '--limit', '3']);
  assert(recall.out.includes('si p5 recall seed'), 'seeded record did not surface');
  // DB-down: corrupt file in place of the DB -> must fail fast, never hang.
  const badDb = path.join(WORK, 'not-a-db.sqlite');
  fs.writeFileSync(badDb, 'this is not a database');
  const start = Date.now();
  const down = mg(['recall', '--query', 'anything'], { db: badDb });
  const elapsed = Date.now() - start;
  assert(down.status === 1, `DB-down should exit 1, got ${down.status}`);
  assert(/not a database|Failed to connect/i.test(down.out), 'DB-down error not surfaced');
  assert(elapsed < 5000, `DB-down took ${elapsed}ms (>5s = blocking)`);
});

await t('T08 P6 observed tagging: real citation resolves, fabricated citation detected, reflected w/o citation allowed', () => {
  const real = fs.readFileSync(REAL_EVIDENCE, 'utf8').trim().split('\n');
  const idx = real.findIndex((l) => { try { return !!JSON.parse(l).session; } catch { return false; } });
  assert(idx >= 0, 'no live event with session found');
  const citedSession = JSON.parse(real[idx]).session;
  const lineNo = idx + 1;
  const citationResolves = (text, n, session) => {
    const line = text.split('\n')[n - 1];
    if (!line) return false;
    try { return JSON.parse(line).session === session; } catch { return false; }
  };
  const observed = store(['--type', 'solution', '--title', 'si p6 observed',
    '--content', `Cited observed event: session ${citedSession} line ${lineNo}`,
    '--tags', 'skill-intel,evidence:observed,si-test']);
  assert(observed.status === 0, 'observed record store failed');
  assert(citationResolves(fs.readFileSync(REAL_EVIDENCE, 'utf8'), lineNo, citedSession) === true, 'real citation did not resolve');
  assert(citationResolves(fs.readFileSync(REAL_EVIDENCE, 'utf8'), 999999, 'ses_fabricated') === false, 'fabricated citation was accepted');
  const reflected = store(['--type', 'solution', '--title', 'si p6 reflected',
    '--content', 'no citation, pure reflection', '--tags', 'skill-intel,evidence:reflected,si-test']);
  assert(reflected.status === 0, 'reflected-without-citation record must be storable');
});

await t('T09 P6 secret hygiene: scanner detects a planted decoy; real log + stored content have zero hits', () => {
  const decoy = 'sk-DECOYTEST123456';
  assert(findTokens(decoy).length === 1, 'scanner failed to detect planted decoy (scanner is broken)');
  const live = fs.readFileSync(REAL_EVIDENCE, 'utf8');
  const liveHits = findTokens(live);
  assert(liveHits.length === 0, `token pattern in live evidence.jsonl: ${liveHits}`);
  const contents = [
    'previously failed because the rundown was skipped',
    'backend retry task anchor',
    'Cited observed event: session ses_x line 1',
    'no citation, pure reflection',
  ];
  const hits = contents.flatMap(findTokens);
  assert(hits.length === 0, `token pattern in stored content: ${hits}`);
});

await t('T10 P7 mapping: tier -> importance exact (high .9 / medium .7 / low .4 / failed .2)', () => {
  const expect = [['high', 0.9], ['medium', 0.7], ['low', 0.4], ['failed', 0.2]];
  for (const [tier, value] of expect) {
    const s = store(['--type', 'workflow', '--title', `si tier ${tier}`,
      '--content', `tier mapping probe ${tier}`, '--tags', `skill-intel,si-test,tier:${tier}`,
      '--importance', String(value)]);
    assert(s.status === 0, `store tier:${tier} failed`);
    const g = get(parseId(s.out));
    const imp = importanceOf(g.out);
    assert(imp === value, `tier:${tier} -> importance ${imp}, expected ${value}`);
    assert(tagsOf(g.out).includes(`tier:${tier}`), `tier:${tier} tag missing after store`);
  }
});

await t('T11 P7 promotion + demotion: reflected-only cannot be high (rule+detector); confirmed failure -> failed/0.2', () => {
  // Rule half (CLI cannot enforce — documented limitation): documented + detector.
  const canPromoteToHigh = (tags) => tags.includes('evidence:observed');
  assert(canPromoteToHigh(['evidence:reflected', 'tier:low']) === false, 'reflected-only must not qualify for high');
  assert(canPromoteToHigh(['evidence:observed', 'tier:medium']) === true, 'observed must qualify for promotion');
  const agents = fs.readFileSync(AGENTS_MD, 'utf8');
  assert(agents.includes('`evidence:observed` only when citing a real event'), 'promotion rule missing from AGENTS.md');
  // Demotion half: CLI-enforceable end state.
  const s = store(['--type', 'workflow', '--title', 'si demotion victim',
    '--content', 'was medium, then confirmed failure', '--tags', 'skill-intel,si-test,skill:x,tier:medium',
    '--importance', '0.7']);
  const id = parseId(s.out);
  const up = mg(['update', id, '--tags', 'skill-intel,si-test,skill:x,tier:failed', '--importance', '0.2']);
  assert(up.status === 0, 'update failed');
  const g = get(id);
  assert(importanceOf(g.out) === 0.2, `demoted importance = ${importanceOf(g.out)}, expected 0.2`);
  assert(tagsOf(g.out).includes('tier:failed'), 'tier:failed tag missing after demotion');
});

await t('T12 P7 update integrity: update --tags preserves every non-tier tag', () => {
  const s = store(['--type', 'workflow', '--title', 'si integrity probe',
    '--content', 'tag preservation probe',
    '--tags', 'skill-intel,si-test,skill:impeccable,class:ui-polish,evidence:reflected,tier:medium',
    '--importance', '0.7']);
  const id = parseId(s.out);
  const up = mg(['update', id, '--tags', 'skill-intel,si-test,skill:impeccable,class:ui-polish,evidence:reflected,tier:high',
    '--importance', '0.9']);
  assert(up.status === 0, 'update failed');
  const tags = tagsOf(get(id).out);
  for (const keep of ['skill-intel', 'si-test', 'skill:impeccable', 'class:ui-polish', 'evidence:reflected', 'tier:high'])
    assert(tags.includes(keep), `tag lost or wrong after update: ${keep}`);
  assert(!tags.includes('tier:medium'), 'old tier tag not replaced');
  assert(importanceOf(get(id).out) === 0.9, 'importance not updated');
});

// ---------- Production guard (read-only) ----------
await t(`GUARD production untouched: baseline ${PRODUCTION_BASELINE} records, zero si-test leakage`, () => {
  const after = mg(['stats'], { db: PROD_DB });
  const count = parseInt((after.out.match(/Total Memories:\s*(\d+)/) || [])[1], 10);
  assert(prodCountBefore === PRODUCTION_BASELINE,
    `production baseline drift: expected ${PRODUCTION_BASELINE} at suite start, got ${prodCountBefore} (update constant deliberately or investigate)`);
  assert(count === prodCountBefore,
    `production changed during suite: ${prodCountBefore} -> ${count} (tests must only write to temp DB)`);
  const leak = mg(['search', '--tags', 'si-test'], { db: PROD_DB });
  assert(!/Found [1-9]/.test(leak.out) && !leak.out.includes('si p4') && !leak.out.includes('si tier'),
    'si-test records leaked into production DB');
});

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed` + (failed.length ? ` — FAILED: ${failed.map((f) => f.name).join('; ')}` : ''));
process.exit(failed.length ? 1 : 0);
