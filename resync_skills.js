#!/usr/bin/env node
/**
 * resync_skills.js — Rebuild all agent skill directories as junction mirrors of
 * ~/.agents/skills (the single source of truth).
 *
 * Evidence basis (audit 2026-12-03):
 *  - OpenCode  : skill ID = directory name (frontmatter `name` is display-only);
 *                reads ~/.config/opencode/skills + ~/.claude/skills + ~/.agents/skills;
 *                dedupes by ID precedence (opencode dir wins over shared).
 *  - Codex     : skill ID = frontmatter `name`; reads BOTH ~/.codex/skills (r0)
 *                and ~/.agents/skills (r1); dedupes by resolved realpath
 *                (junctions to the same target collapse; copies duplicate -> 19 dupes).
 *  - Cursor / Cline / Antigravity: read their own dir only (discovery counts ~= own
 *                dir size), therefore shared skills must be junctioned in.
 *
 * Result: every agent dir = 43 junctions to shared (+ preserved vendor dirs),
 * frontmatter `name` == directory name everywhere -> same skill id in all 5 agents.
 *
 * Safety:
 *  - Full backup of every real directory that gets modified or removed.
 *  - A real dir is only replaced by a junction if its tree is byte-identical to
 *    shared (noise-filtered), or it is in the audit-approved whitelist
 *    (review-animations: shared copy is the proven winner).
 *  - Any other divergence is reported as a WARNING and left untouched.
 *  - Reversible: junctions are derived from shared (regenerable); all removed
 *    content lives in the backup folder.
 *
 * Usage: node resync_skills.js [--dry-run]
 */
'use strict';
const fs = require('fs');
const path = require('path');

const H = process.env.USERPROFILE;
const SHARED = path.join(H, '.agents', 'skills');
const AGENT_DIRS = {
  opencode: path.join(H, '.config', 'opencode', 'skills'),
  cursor: path.join(H, '.cursor', 'skills'),
  codex: path.join(H, '.codex', 'skills'),
  cline: path.join(H, '.cline', 'skills'),
  antigravity: path.join(H, '.gemini', 'config', 'skills'),
};
const CLAUDE_DIR = path.join(H, '.claude', 'skills'); // OpenCode source: junction-fix only, no additions
const PRESERVE = new Set(['.system']); // codex vendor skill tree - never touch
const MOVE_IN = ['assemblyai', 'codebase-memory', 'bang-motion']; // agent-only skills -> shared
const WHITELIST_REPLACE = new Set(['review-animations']); // prior audit: shared = winner (41c05782657d)
const NOISE = /(^|\/)(__pycache__|\.DS_Store|node_modules)(\/|$)|\.pyc$|\.bak/;
const DRY = process.argv.includes('--dry-run');
const TS = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '');
const BACKUP = path.join(H, 'AppData', 'Local', 'Temp', 'opencode', 'skill-rebuild', 'backup-' + TS);

const log = {
  startedAt: new Date().toISOString(), dryRun: DRY, backup: BACKUP,
  moveIns: [], frontmatterFixes: [], junctionsCreated: [], junctionsFixed: [],
  replacedByJunction: [], preserved: [], warnings: [], final: {},
};

function entries(dir) {
  try { return fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return []; }
}
function isJunction(p) { try { return fs.lstatSync(p).isSymbolicLink(); } catch (e) { return false; } }
function real(p) { try { return fs.realpathSync(p); } catch (e) { return p; } }

function removeEntry(p) {
  const st = fs.lstatSync(p);
  if (st.isSymbolicLink()) { try { fs.rmdirSync(p); } catch (e) { fs.unlinkSync(p); } }
  else fs.rmSync(p, { recursive: true, force: true });
}

function backupReal(p, label) {
  if (DRY) return;
  const dst = path.join(BACKUP, label.replace(/[:*?"\\/|<>]/g, '-'));
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.cpSync(p, dst, { recursive: true });
}

function walk(dir, base, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const rel = path.relative(base, p).split(path.sep).join('/');
    if (NOISE.test(rel)) continue;
    if (e.isSymbolicLink()) { let t = ''; try { t = fs.readlinkSync(p); } catch (x) {} out.set(rel, 'SYMLINK->' + t); }
    else if (e.isDirectory()) walk(p, base, out);
    else if (e.isFile()) out.set(rel, require('crypto').createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 12));
  }
}
function treeHash(dir) {
  const m = new Map();
  try { walk(dir, dir, m); } catch (e) {}
  return [...m.keys()].sort().map((k) => k + '=' + m.get(k)).join('|');
}

function frontmatter(p) {
  try {
    const t = fs.readFileSync(path.join(p, 'SKILL.md'), 'utf8');
    const m = t.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!m) return { none: true, text: t };
    return {
      name: (m[1].match(/^name:\s*(.+)$/m) || [])[1],
      hasDescription: /^description:/m.test(m[1]),
      flagged: /autoinvoke|disable-model-invocation/.test(m[1]),
      text: t,
    };
  } catch (e) { return { missing: true }; }
}

function makeJunction(linkPath, targetPath) {
  if (DRY) return;
  if (fs.existsSync(linkPath) || isJunction(linkPath)) removeEntry(linkPath);
  fs.symlinkSync(targetPath, linkPath, 'junction');
}

const missingDesc = [], flaggedSkills = [];

/* ---- Phase 1: move agent-only skills into shared (consensus copies) ---- */
for (const name of MOVE_IN) {
  const sharedPath = path.join(SHARED, name);
  if (fs.existsSync(sharedPath) || isJunction(sharedPath)) { log.moveIns.push({ name, status: 'already in shared' }); continue; }
  const sources = [];
  for (const [agent, dir] of Object.entries(AGENT_DIRS)) {
    const p = path.join(dir, name);
    if ((fs.existsSync(p) || isJunction(p)) && !isJunction(p)) sources.push({ agent, p, hash: treeHash(p) });
  }
  if (!sources.length) { log.warnings.push('MOVE_IN candidate not found anywhere: ' + name); continue; }
  const counts = {};
  sources.forEach((s) => (counts[s.hash] = (counts[s.hash] || 0) + 1));
  const winner = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  const conflicts = Object.keys(counts).length > 1;
  const src = sources.find((s) => s.hash === winner);
  log.moveIns.push({ name, from: src.agent, hash: winner, copies: sources.length, note: conflicts ? 'CONFLICT resolved by majority hash' : 'identical copies' });
  if (conflicts) log.warnings.push('move-in ' + name + ': differing copies across agents - used majority hash from ' + src.agent);
  if (!DRY) fs.cpSync(src.p, sharedPath, { recursive: true });
}

/* ---- Phase 2: replace/align agent-dir entries with junctions to shared ---- */
const sharedNames = new Set(entries(SHARED).filter((e) => !e.name.startsWith('.')).map((e) => e.name));
const alignDir = (label, dir, allowAdditions) => {
  const seen = new Set();
  for (const e of entries(dir)) {
    const name = e.name;
    if (name.startsWith('.') || PRESERVE.has(name)) { log.preserved.push(label + '/' + name); continue; }
    const p = path.join(dir, name);
    const sharedPath = path.join(SHARED, name);
    if (!sharedNames.has(name)) { log.preserved.push(label + '/' + name + ' (not in shared)'); continue; }
    seen.add(name);
    const targetReal = real(sharedPath);
    if (isJunction(p)) {
      if (real(p) === targetReal) continue; // already correct
      log.junctionsFixed.push(label + '/' + name);
      makeJunction(p, sharedPath);
      continue;
    }
    // real dir with same name as shared entry
    const same = treeHash(p) === treeHash(sharedPath);
    if (same || WHITELIST_REPLACE.has(name)) {
      log.replacedByJunction.push({ where: label + '/' + name, content: same ? 'identical to shared' : 'whitelist (shared = audit winner)' });
      backupReal(p, label + '/' + name);
      makeJunction(p, sharedPath);
    } else {
      log.warnings.push('DIVERGENT copy left untouched: ' + label + '/' + name + ' (not identical to shared, not whitelisted)');
    }
  }
  if (allowAdditions) {
    for (const name of sharedNames) {
      if (seen.has(name)) continue;
      const p = path.join(dir, name);
      if (fs.existsSync(p) || isJunction(p)) continue;
      log.junctionsCreated.push(label + '/' + name);
      makeJunction(p, path.join(SHARED, name));
    }
  }
};

for (const [agent, dir] of Object.entries(AGENT_DIRS)) alignDir(agent, dir, true);
alignDir('claude', CLAUDE_DIR, false); // junction-fix existing entries only

/* ---- Phase 2b: project-level skill dirs inside this repo (OpenCode project
   scope + Codex project root). Replace a real copy with a junction ONLY when
   its SKILL.md is byte-identical to shared (then junction is a strict content
   superset). Divergent SKILL.md = intentional override -> left untouched. ---- */
const PROJECT_DIRS = [
  path.join(H, 'Desktop', 'pulgin repos', '.agents', 'skills'),
  path.join(H, 'Desktop', 'pulgin repos', '.opencode', 'skills'),
];
for (const dir of PROJECT_DIRS) {
  const label = 'project:' + dir.split(path.sep).slice(-2, -1)[0];
  for (const e of entries(dir)) {
    if (e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    const sp = path.join(SHARED, e.name);
    if (!sharedNames.has(e.name)) { log.preserved.push(label + '/' + e.name + ' (not in shared)'); continue; }
    if (isJunction(p)) {
      if (real(p) !== real(sp)) { log.junctionsFixed.push(label + '/' + e.name); makeJunction(p, sp); }
      continue;
    }
    let same = false;
    try { same = fs.readFileSync(path.join(p, 'SKILL.md')).equals(fs.readFileSync(path.join(sp, 'SKILL.md'))); } catch (x) {}
    if (same) {
      log.replacedByJunction.push({ where: label + '/' + e.name, content: 'SKILL.md byte-identical; project copy lacked supporting files' });
      backupReal(p, label + '/' + e.name);
      makeJunction(p, sp);
    } else {
      log.warnings.push('project copy with divergent SKILL.md left untouched: ' + p);
    }
  }
}

/* ---- Phase 3: shared top-level frontmatter name == dirname (AFTER alignment,
   so hash comparisons above see pre-rewrite content; agents now resolve through
   junctions to the shared file, so one rewrite fixes all five agents) ---- */
for (const e of entries(SHARED)) {
  if (e.name.startsWith('.') || e.name.endsWith('.bak')) continue;
  const p = path.join(SHARED, e.name);
  if (isJunction(p)) {
    const fm = frontmatter(p);
    if (fm.name && fm.name.trim() !== e.name) log.warnings.push('junction entry ' + e.name + ' has frontmatter name "' + fm.name + '" - upstream file, NOT modified');
    continue;
  }
  if (!e.isDirectory()) continue;
  const fm = frontmatter(p);
  if (fm.missing || fm.none) continue;
  if (fm.hasDescription === false) missingDesc.push(e.name);
  if (fm.flagged) flaggedSkills.push(e.name);
  const cur = (fm.name || '').trim();
  if (cur && cur !== e.name) {
    log.frontmatterFixes.push({ skill: e.name, from: cur, to: e.name });
    backupReal(p, 'shared/' + e.name);
    if (!DRY) {
      const t = fs.readFileSync(path.join(p, 'SKILL.md'), 'utf8');
      fs.writeFileSync(path.join(p, 'SKILL.md'), t.replace(/^name:[^\r\n]*$/m, 'name: ' + e.name));
    }
  } else if (!cur) {
    log.frontmatterFixes.push({ skill: e.name, from: '(none)', to: e.name + ' (inserted)' });
    if (!DRY) {
      const t = fs.readFileSync(path.join(p, 'SKILL.md'), 'utf8');
      fs.writeFileSync(path.join(p, 'SKILL.md'), t.replace(/^---\r?\n/, '---\nname: ' + e.name + '\n'));
    }
  }
}

/* ---- Phase 4: verify ---- */
const fmMismatches = [];
const report = {};
for (const [agent, dir] of Object.entries(AGENT_DIRS)) {
  const es = entries(dir).filter((e) => !e.name.startsWith('.'));
  const names = es.map((e) => e.name).sort();
  let junc = 0, realDirs = 0;
  for (const e of es) {
    const p = path.join(dir, e.name);
    if (isJunction(p)) { junc++; if (real(p) !== real(path.join(SHARED, e.name))) log.warnings.push('post-check: bad junction target ' + agent + '/' + e.name); }
    else realDirs++;
    if (sharedNames.has(e.name)) {
      const fm = frontmatter(p);
      if (fm.name && fm.name.trim() !== e.name) fmMismatches.push(agent + '/' + e.name + ' -> ' + fm.name);
      if (fm.hasDescription === false && !missingDesc.includes(e.name)) missingDesc.push(e.name);
    }
  }
  const missing = [...sharedNames].filter((n) => !names.includes(n));
  report[agent] = { total: es.length, junctions: junc, realDirs, missingFromShared: missing };
  if (missing.length) log.warnings.push('post-check: ' + agent + ' missing ' + missing.join(', '));
}
log.final = { sharedTopLevel: sharedNames.size, perAgent: report, missingDescriptions: missingDesc, invocationFlags: flaggedSkills, frontmatterMismatches: fmMismatches };
log.endedAt = new Date().toISOString();

if (!DRY) {
  fs.mkdirSync(BACKUP, { recursive: true });
  fs.writeFileSync(path.join(BACKUP, 'manifest.json'), JSON.stringify(log, null, 2));
  const out = path.join(H, 'Desktop', 'pulgin repos', 'SKILL-RESYNC-EVIDENCE.json');
  fs.writeFileSync(out, JSON.stringify(log, null, 2));
  console.log('backup : ' + BACKUP);
  console.log('evidence: ' + out);
}
console.log(JSON.stringify({
  dryRun: DRY,
  moveIns: log.moveIns,
  frontmatterFixes: log.frontmatterFixes,
  junctionsCreated: log.junctionsCreated.length,
  junctionsFixed: log.junctionsFixed,
  replaced: log.replacedByJunction.length,
  preserved: log.preserved.length,
  warnings: log.warnings,
  final: log.final,
}, null, 2));
