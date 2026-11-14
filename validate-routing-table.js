/* ============================================================================
 * validate-routing-table.js
 *
 * The global agent instruction files carry a deterministic "Trigger -> skill ID"
 * routing table. A routing entry that points at a skill the agent cannot load is
 * a silent trap: the agent is told to load it, the load fails, and the task
 * silently degrades. This checks every referenced skill id against what is
 * actually installed for each agent.
 *
 * Discovery mirrors what the agent harness actually does:
 *   - a directory entry counts as a skill dir even when it is a JUNCTION
 *     (readdir with withFileTypes reports junctions as symlinks, not dirs)
 *   - SKILL.md is discovered RECURSIVELY (e.g. gsap/gsap-core/SKILL.md)
 *   - a skill is addressable by its directory name AND by its frontmatter name:
 *
 * Usage: node validate-routing-table.js
 * ========================================================================== */
"use strict";
const fs = require("fs");
const path = require("path");
const HOME = process.env.USERPROFILE || process.env.HOME;

const INSTRUCTION_FILES = [
  `${HOME}/.config/opencode/AGENTS.md`,
  `${HOME}/.codex/AGENTS.md`,
  `${HOME}/.gemini/GEMINI.md`,
  `${HOME}/Desktop/pulgin repos/GLOBAL-AGENT-POLICY.md`,
];

const AGENT_SKILL_DIRS = {
  opencode: [`${HOME}/.config/opencode/skills`, `${HOME}/.agents/skills`],
  cursor: [`${HOME}/.cursor/skills`, `${HOME}/.cursor/skills-cursor`, `${HOME}/.agents/skills`],
  codex: [`${HOME}/.codex/skills`, `${HOME}/.agents/skills`],
  cline: [`${HOME}/.cline/skills`, `${HOME}/.agents/skills`],
  antigravity: [`${HOME}/.gemini/config/skills`, `${HOME}/.agents/skills`],
};

function exists(p) { try { fs.statSync(p); return true; } catch { return false; } }
function isDirOrLink(p) { try { const st = fs.statSync(p); return st.isDirectory(); } catch { return false; } }

/* collect every addressable skill name under a root, recursively */
function collect(root, names, depth) {
  if (depth < 0 || !exists(root)) return;
  let ents; try { ents = fs.readdirSync(root, { withFileTypes: true }); } catch { return; }
  for (const e of ents) {
    if (!e.isDirectory() && !e.isSymbolicLink()) continue;
    const p = path.join(root, e.name);
    if (!isDirOrLink(p)) continue;
    names.add(e.name);                       // the directory name is addressable
    const md = path.join(p, "SKILL.md");
    if (exists(md)) {
      try {
        const t = fs.readFileSync(md, "utf8");
        const m = t.match(/^---\r?\n([\s\S]*?)\r?\n---/);
        const nm = m && m[1].match(/^name:\s*(.+)$/m);
        if (nm) names.add(nm[1].trim().replace(/^['"]|['"]$/g, ""));
      } catch { /* ignore */ }
    }
    // keep descending: a skill dir may itself contain nested skills
    // (e.g. motion-anything/motion-intent/SKILL.md).
    collect(p, names, depth - 1);
  }
}

const AGENTS = Object.keys(AGENT_SKILL_DIRS);
const installed = {};
for (const a of AGENTS) {
  const names = new Set();
  for (const d of AGENT_SKILL_DIRS[a]) collect(d, names, 4);
  installed[a] = names;
}

/* ---- parse the routing tables ---- */
const ROUTE_ROW = /^\|\s*([^|]+?)\s*\|\s*(.+?)\s*\|?\s*$/;
const rows = [];
const sources = [];
for (const f of INSTRUCTION_FILES) {
  if (!exists(f)) { sources.push({ file: f, exists: false, rows: 0 }); continue; }
  const text = fs.readFileSync(f, "utf8");
  const fileRows = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim().startsWith("|")) continue;
    const m = ROUTE_ROW.exec(line);
    if (!m) continue;
    const trigger = m[1].trim();
    if (/^(task is about|trigger|--)/i.test(trigger)) continue;
    const target = m[2].replace(/`/g, "").trim();
    const parts = target.split(/\s*(?:->|\+|,|\bor\b)\s*/i)
      .map((x) => x.replace(/\s*\(.*\)$/, "").trim())
      .filter((x) => x && !/^(router|sub-skills|none)$/i.test(x));
    for (const id of parts) {
      if (!/^[a-zA-Z][a-zA-Z0-9._-]*$/.test(id)) continue;
      fileRows.push({ trigger, id });
    }
  }
  rows.push(...fileRows);
  sources.push({ file: f, exists: true, rows: fileRows.length });
}

console.log("=== instruction files scanned ===");
for (const s of sources) console.log(`  ${s.exists ? "OK  " : "MISS"} ${s.file}${s.exists ? ` (${s.rows} routing rows)` : ""}`);
const uniqIds = [...new Set(rows.map((r) => r.id))];
console.log(`\ntotal routing references parsed: ${rows.length}  (distinct skill ids: ${uniqIds.length})`);

console.log("\n=== per-agent routing resolution ===");
const missingByAgent = {};
for (const a of AGENTS) {
  const missing = new Map();
  for (const r of rows) if (!installed[a].has(r.id) && !missing.has(r.id)) missing.set(r.id, r.trigger);
  missingByAgent[a] = missing;
  const resolvable = uniqIds.filter((id) => installed[a].has(id)).length;
  console.log(`  ${a.padEnd(12)} ${resolvable}/${uniqIds.length} routed ids resolvable` + (missing.size ? `  | MISSING: ${[...missing.keys()].join(", ")}` : ""));
}

console.log("\n=== unroutable skill ids ===");
let anyMissing = false;
for (const id of uniqIds) {
  const miss = AGENTS.filter((a) => !installed[a].has(id));
  if (miss.length) {
    anyMissing = true;
    const trig = rows.find((r) => r.id === id).trigger;
    console.log(`  ${id.padEnd(26)} missing for ${miss.length}/5 agents: ${miss.join(", ")}`);
    console.log(`      trigger: "${trig}"`);
  }
}
console.log(`\nRESULT: ${anyMissing ? "SOME ROUTED IDS CANNOT BE LOADED BY SOME AGENTS" : "ALL ROUTED IDS RESOLVE FOR EVERY AGENT"}`);
process.exit(anyMissing ? 1 : 0);
