// skill-intelligence-plugin.mjs — OpenCode plugin: observed skill-use evidence.
//
// Records ONE append-only JSONL line per completed tool execution (whitelisted
// tools only) so the Skill Intelligence system can learn which skills actually
// get used, with what outcome — physically separate from agent reflection
// (which lives in MemoryGraph with `evidence:reflected` tags; this log is
// `evidence:observed`).
//
// Registered in ~/.config/opencode/opencode.jsonc (V2 `plugin` array).
// Data: ~/.config/opencode/skill-intelligence/evidence.jsonl
//   (redirectable for tests via SKILL_INTELLIGENCE_HOME)
//
// Hard rules (see SKILL-INTELLIGENCE-ARCHITECTURE.md §4):
//   - whitelisted fields ONLY; never raw args, never result bodies
//   - bash recorded ONLY for skill-intel self-check commands (name + outcome)
//   - never throws: a monitoring failure must not break the tool pipeline
//   - one default export serves both plugin APIs: V2 reads `id` + `setup`,
//     V1 calls `server()` (same pattern as ponytail.mjs)

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ID = 'skill-intelligence';

const HOME =
  process.env.SKILL_INTELLIGENCE_HOME ||
  path.join(os.homedir(), '.config', 'opencode', 'skill-intelligence');
const LOG = path.join(HOME, 'evidence.jsonl');

// ponytail: fixed per-entry size ceiling — a runaway path must not bloat the
// log; upgrade path is field-level truncation if real paths hit it.
const MAX_ENTRY_CHARS = 2000;

// File tools: record only the path field + outcome (never contents).
const FILE_TOOLS = new Set(['read', 'grep', 'glob', 'edit', 'write']);
const PATH_KEYS = ['file', 'path', 'filePath', 'source'];
// Skill loader tools: record only the skill id + outcome.
const SKILL_RE = /^skill/i;
// Commands this plugin itself is allowed to see from `bash` (skill-intel
// self-checks only — never general shell output or arguments).
const SELF_CHECK_RE = /^skill-intel\b/;

function now() {
  return new Date().toISOString();
}

function pickPath(args) {
  if (!args || typeof args !== 'object') return null;
  for (const key of PATH_KEYS) {
    const v = args[key];
    if (typeof v === 'string' && v) return v.slice(0, 300);
  }
  return null;
}

function pickSkillId(args) {
  if (!args || typeof args !== 'object') return null;
  for (const key of ['id', 'skill', 'name']) {
    const v = args[key];
    if (typeof v === 'string' && v) return v.slice(0, 100);
  }
  return null;
}

function bashSelfCheckName(args) {
  const cmd = args && typeof args.command === 'string' ? args.command.trim() : '';
  if (!SELF_CHECK_RE.test(cmd)) return null;
  const first = cmd.split(/\s+/)[0];
  return first ? first.slice(0, 100) : null;
}

// Returns a whitelisted event object, or null when the tool is out of scope.
// `session` (when the hook exposes it) lets P6 citations name a real session.
function toEvent(tool, args, status, session) {
  if (!tool) return null;
  const base = { ts: now(), evidence: 'observed', tool, status };
  if (session) base.session = String(session).slice(0, 60);

  if (FILE_TOOLS.has(tool)) {
    const file = pickPath(args);
    return file ? { ...base, skill: null, file } : null;
  }
  if (SKILL_RE.test(tool)) {
    const skill = pickSkillId(args);
    // A skill load with no parseable id is still evidence — record the fact.
    return { ...base, skill, file: null };
  }
  if (tool === 'bash') {
    const name = bashSelfCheckName(args);
    return name ? { ...base, skill: null, name } : null;
  }
  return null;
}

function append(entry) {
  let line;
  try {
    line = JSON.stringify(entry);
  } catch {
    return; // never let serialization break the pipeline
  }
  if (line.length > MAX_ENTRY_CHARS) {
    line = JSON.stringify({ ...entry, truncated: true });
  }
  try {
    fs.mkdirSync(HOME, { recursive: true });
    fs.appendFileSync(LOG, line + '\n', 'utf8');
  } catch {
    // swallow: evidence logging is best-effort monitoring
  }
}

function record(tool, args, status, session) {
  try {
    const entry = toEvent(tool, args, status, session);
    if (entry) append(entry);
  } catch {
    // swallow: a monitoring failure must never break the tool pipeline
  }
}

// V2 plugin definition (what the running server validates against).
export default {
  id: ID,
  setup: async (ctx) => {
    const hooks = ctx?.tool?.hook;
    if (typeof hooks !== 'function') return; // unexpected API: degrade to no-op
    await hooks('execute.after', (event) => {
      const status =
        event?.status === 'error' || event?.status === 'failed'
          ? 'error'
          : 'ok';
      record(event?.tool, event?.input, status, event?.sessionID);
    });
  },
};

// V1 fallback (hooks-object API), same records.
export function server() {
  return {
    'tool.execute.after': async (input, output) => {
      record(input?.tool, input?.args, output ? 'ok' : 'error', input?.sessionID);
    },
  };
}
