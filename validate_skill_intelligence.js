#!/usr/bin/env node
/**
 * validate_skill_intelligence.js
 * ---------------------------------------------------------------------------
 * Validator for the Skill Intelligence & Workflow Learning System (OpenCode).
 *
 * IMPORTANT — what this script is and is NOT. Three tiers, deliberately
 * separated so a green run can never be mistaken for a live behavioral claim:
 *
 *   STATIC (sections 1-6)
 *     Files exist, plugin source shape, AGENTS.md protocol section (markers,
 *     word budget, BOM/CRLF, backup), opencode.jsonc untouched (JSONC parses,
 *     no skill-intelligence key, MCP/provider intact), registries valid and
 *     byte-identical, five project documents present with required sections,
 *     test-suite artifact present, no token-shaped secrets in written config.
 *
 *   INTEGRATION (sections 7-10)
 *     Invokes local tooling and inspects artifacts produced by the running
 *     system: installed-copy hash parity, opencode.log load/failure lines,
 *     evidence.jsonl structural integrity (JSON, whitelist keys, session
 *     rule, skill events, secret scan), memorygraph CLI reachability, live
 *     production count == PRODUCTION_BASELINE declared in run-tests.mjs,
 *     the six Phase 11 demonstration records with their tier tags, no
 *     si-test leakage into production, demo deliverables (on disk OR backed
 *     by a successful write event in evidence.jsonl — Temp is ephemeral).
 *
 *   RUNTIME (printed at the end, NEVER auto-asserted)
 *     Requires a live OpenCode session: the 13-test suite result, the plugin
 *     recording real agent turns, recall-before-work changing selection,
 *     the tier lifecycle in a live session, and the "loaded skill is not an
 *     executed skill" honesty check. Results are recorded by hand in
 *     SKILL-INTELLIGENCE-VALIDATION-REPORT.md and never asserted here.
 *
 * Passing STATIC+INTEGRATION does NOT prove a live agent follows the
 * protocol. It proves the state that makes following it possible.
 *
 * Usage:  node validate_skill_intelligence.js
 * Exit:   0 = all static + integration checks pass, 1 = at least one failure
 *         (runtime items never affect the exit code)
 *
 * Disclosure rules mirrored from run-tests.mjs: if you deliberately store
 * production records or purge them, update PRODUCTION_BASELINE in the same
 * change and say so in the report; if you purge the demonstration records,
 * adjust section 9 accordingly in the same change.
 */

"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawnSync } = require("child_process");

/* ---------------------------------------------------------------- config -- */

const PATHS = {
  pluginSrc: "C:\\Users\\prakul\\Desktop\\pulgin repos\\skill-intelligence-plugin.mjs",
  pluginInstalled: "C:\\Users\\prakul\\.config\\opencode\\plugins\\skill-intelligence.ts",
  pluginsDir: "C:\\Users\\prakul\\.config\\opencode\\plugins",
  agentsMd: "C:\\Users\\prakul\\.config\\opencode\\AGENTS.md",
  opencodeConfig: "C:\\Users\\prakul\\.config\\opencode\\opencode.jsonc",
  registryWorkspace: "C:\\Users\\prakul\\Desktop\\pulgin repos\\RESOURCE-REGISTRY.json",
  registryGlobal: "C:\\Users\\prakul\\.ai-global\\RESOURCE-REGISTRY.json",
  evidenceLog: "C:\\Users\\prakul\\.config\\opencode\\skill-intelligence\\evidence.jsonl",
  opencodeLog: "C:\\Users\\prakul\\.local\\share\\opencode\\log\\opencode.log",
  tests: "C:\\Users\\prakul\\Desktop\\pulgin repos\\skill-intelligence-tests\\run-tests.mjs",
  prodDb: "C:\\Users\\prakul\\.memorygraph\\memory.db",
  mg: "C:\\Users\\prakul\\.bun\\bin\\memorygraph.exe",
  demoA: "C:\\Users\\prakul\\AppData\\Local\\Temp\\opencode\\test-artifacts\\skill-intel-demos\\demo-a-style-brief.md",
  demoC: "C:\\Users\\prakul\\AppData\\Local\\Temp\\opencode\\test-artifacts\\skill-intel-demos\\demo-c-repeat-rundown.md",
  docs: {
    audit: "C:\\Users\\prakul\\Desktop\\pulgin repos\\SKILL-INTELLIGENCE-TECHNICAL-AUDIT.md",
    architecture: "C:\\Users\\prakul\\Desktop\\pulgin repos\\SKILL-INTELLIGENCE-ARCHITECTURE.md",
    schema: "C:\\Users\\prakul\\Desktop\\pulgin repos\\SKILL-INTELLIGENCE-MEMORY-SCHEMA.md",
    protocols: "C:\\Users\\prakul\\Desktop\\pulgin repos\\SKILL-INTELLIGENCE-PROTOCOLS.md",
    report: "C:\\Users\\prakul\\Desktop\\pulgin repos\\SKILL-INTELLIGENCE-VALIDATION-REPORT.md",
  },
};

// Phase 11 demonstration records (production). If you deliberately purge
// them, update this list and PRODUCTION_BASELINE in the same change.
const DEMO_RECORDS = [
  { id: "4820d76a-df81-4782-836a-00a7f618a520", label: "Demo A task anchor", expect: ["class:cinematic", "evidence:observed"], importance: "0.5" },
  { id: "5dc4d0b0-a325-49b2-88b9-838772710561", label: "Demo A usage (promoted)", expect: ["tier:medium", "skill:bang-motion"], importance: "0.7" },
  { id: "1f67b64c-d5d9-4ebf-9612-f61137962a3a", label: "Demo B task anchor", expect: ["class:backend", "outcome:success"], importance: "0.5" },
  { id: "92b2edef-4016-49f7-92ff-aeac92f5978b", label: "Demo B problem (failed tier)", expect: ["tier:failed", "outcome:failure"], importance: "0.2" },
  { id: "5a25fdda-b5da-45a9-8aba-27ec657e21db", label: "Demo C task anchor", expect: ["class:cinematic", "skill:bang-motion"], importance: "0.5" },
  { id: "0e751ad0-51b0-4e30-90de-6c0a40a605e8", label: "Demo C usage (repeat)", expect: ["tier:medium", "outcome:success"], importance: "0.7" },
];

const WHITELIST_KEYS = ["ts", "evidence", "tool", "status", "skill", "file", "name", "session", "truncated"];
const SECRET_PATTERNS = [
  ["GitHub PAT", /ghp_[A-Za-z0-9]{20,}/],
  ["OpenAI-style key", /\bsk-[A-Za-z0-9_-]{10,}/],
  ["AWS access key", /AKIA[0-9A-Z]{16}/],
  ["JWT", /\beyJ[A-Za-z0-9_-]{10,}/],
  ["Private key block", /-----BEGIN [A-Z ]*PRIVATE KEY/],
];

/* --------------------------------------------------------------- helpers -- */

const results = [];
function check(tier, section, name, fn) {
  try {
    const detail = fn();
    results.push({ tier, section, name, status: "PASS", detail: detail || "" });
  } catch (err) {
    results.push({ tier, section, name, status: "FAIL", detail: err.message });
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
function exists(p) {
  return fs.existsSync(p);
}
function readText(p) {
  return fs.readFileSync(p, "utf8");
}
function sha256(p) {
  return crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
}
function findSecrets(text) {
  return SECRET_PATTERNS.filter(([, re]) => re.test(text)).map(([n]) => n);
}
function mg(args) {
  const env = { ...process.env, MEMORY_BACKEND: "sqlite", MEMORY_SQLITE_PATH: PATHS.prodDb };
  const r = spawnSync(PATHS.mg, args, { encoding: "utf8", env, timeout: 30000 });
  return { status: r.status, out: ((r.stdout || "") + (r.stderr || "")).trim() };
}
function parseJsonc(raw) {
  const stripped = raw
    .replace(/^\uFEFF/, "") // UTF-8 BOM (opencode.jsonc carries one)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split(/\r?\n/)
    .map((l) => l.replace(/(^|[^:])\/\/.*$/, "$1"))
    .join("\n");
  return JSON.parse(stripped);
}

/* =========================================================== STATIC CHECKS */

console.log("=".repeat(74));
console.log("SKILL INTELLIGENCE  ::  STATIC / INTEGRATION / RUNTIME VALIDATION");
console.log("=".repeat(74));
console.log(
  "\nSTATIC     = files, config, protocol text as they sit on disk.\n" +
    "INTEGRATION = local tooling invoked; artifacts of the running system inspected.\n" +
    "RUNTIME    = needs a live session; printed for the record, never asserted.\n"
);

/* --- Section 1: plugin source --- */

check("STATIC", "1. plugin source", "skill-intelligence-plugin.mjs exists", () => {
  assert(exists(PATHS.pluginSrc), `missing: ${PATHS.pluginSrc}`);
  const st = fs.statSync(PATHS.pluginSrc);
  assert(st.size > 0, "plugin source is empty");
  return `${st.size} bytes`;
});

check("STATIC", "1. plugin source", "V2 shape (export default {id, setup}) + V1 server() fallback", () => {
  const t = readText(PATHS.pluginSrc);
  assert(/export default\s*\{/.test(t), "no `export default {`");
  assert(/id:\s*ID/.test(t), "no `id:` definition");
  assert(/setup:\s*async/.test(t), "no async `setup` (V2 requires id + setup)");
  assert(/export function server\s*\(/.test(t), "no V1 `server()` fallback export");
  return "V2 default export + V1 fallback both present";
});

check("STATIC", "1. plugin source", "hook is completion-only with try/catch (no throw paths)", () => {
  const t = readText(PATHS.pluginSrc);
  assert(/execute\.after|\"execute\.after\"|'execute\.after'/.test(t), "no execute.after hook");
  const catches = (t.match(/\bcatch\b/g) || []).length;
  assert(catches >= 2, `expected >=2 catch blocks guarding hooks, found ${catches}`);
  return `${catches} catch guards around hooks`;
});

/* --- Section 2: installed copy --- */

check("STATIC", "2. installed copy", "plugins/skill-intelligence.ts exists (auto-discovery scans .ts only)", () => {
  assert(exists(PATHS.pluginInstalled), `missing: ${PATHS.pluginInstalled}`);
  const st = fs.statSync(PATHS.pluginInstalled);
  assert(st.size > 0, "installed copy is empty");
  return `${st.size} bytes`;
});

check("STATIC", "2. installed copy", "exactly one skill-intelligence file in plugins dir (no double-load)", () => {
  const entries = fs.readdirSync(PATHS.pluginsDir).filter((f) => /skill-intelligence/i.test(f));
  assert(entries.length === 1, `expected exactly 1, found ${entries.length}: ${entries.join(", ")}`);
  return entries[0];
});

/* --- Section 3: AGENTS.md protocol section --- */

check("STATIC", "3. protocol section", "'Skill Intelligence' section with P4-P7 markers present", () => {
  assert(exists(PATHS.agentsMd), "AGENTS.md missing");
  const t = readText(PATHS.agentsMd);
  const markers = [
    "### Skill Intelligence (evidence-based skill memory)",
    "memorygraph recall --query",
    "`evidence:observed` only when citing a real event",
    "Tier changes: `memorygraph update <id> --tags <full set> --importance <mapped>`",
    "at most 3 skills per task",
    "Never store secrets, tokens, or full logs in memory.",
  ];
  const missing = markers.filter((m) => !t.includes(m));
  assert(missing.length === 0, `markers missing: ${JSON.stringify(missing)}`);
  return `${markers.length}/${markers.length} protocol markers present`;
});

check("STATIC", "3. protocol section", "section word budget <= 350 words", () => {
  const t = readText(PATHS.agentsMd);
  const start = t.indexOf("### Skill Intelligence");
  assert(start >= 0, "section heading not found");
  const rest = t.slice(start);
  const endMatch = rest.slice(1).search(/\r?\n#{1,3} /);
  const sectionText = endMatch >= 0 ? rest.slice(0, endMatch + 1) : rest;
  const words = (sectionText.match(/\S+/g) || []).length;
  assert(words <= 350, `${words} words > 350 budget`);
  return `${words} words`;
});

check("STATIC", "3. protocol section", "BOM + CRLF line endings preserved", () => {
  const buf = fs.readFileSync(PATHS.agentsMd);
  assert(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, "UTF-8 BOM missing");
  const text = buf.toString("utf8");
  assert(text.includes("\r\n"), "CRLF line endings missing");
  return "BOM intact, CRLF intact";
});

check("STATIC", "3. protocol section", "pre-edit backup AGENTS.md.bak-* exists", () => {
  const dir = path.dirname(PATHS.agentsMd);
  const backups = fs.readdirSync(dir).filter((f) => /^AGENTS\.md\.bak-/.test(f));
  assert(backups.length >= 1, "no AGENTS.md.bak-* backup found");
  return backups[backups.length - 1];
});

/* --- Section 4: opencode.jsonc (content-level; picassoweb MCP entry added
   2026-12-13 for the reverse-engineering integration, backup + disclosed) --- */

check("STATIC", "4. opencode config", "opencode.jsonc parses as JSONC", () => {
  assert(exists(PATHS.opencodeConfig), "opencode.jsonc missing");
  parseJsonc(readText(PATHS.opencodeConfig));
  return "parses";
});

check("STATIC", "4. opencode config", "no skill-intelligence reference (config never modified for this system)", () => {
  const raw = readText(PATHS.opencodeConfig);
  assert(!/skill-intelligence/i.test(raw), "opencode.jsonc mentions skill-intelligence (unexpected change)");
  return "zero references — auto-discovery + AGENTS.md only";
});

check("STATIC", "4. opencode config", "MCP servers: original two + picassoweb (added 2026-12-13, disclosed)", () => {
  const cfg = parseJsonc(readText(PATHS.opencodeConfig));
  const names = Object.keys(cfg.mcp || {}).sort();
  const expected = ["assemblyai-docs", "codebase-memory-mcp", "picassoweb"];
  assert(JSON.stringify(names) === JSON.stringify(expected),
    `unexpected MCP set: ${names.join(", ") || "none"}`);
  const p = cfg.mcp.picassoweb;
  assert(p.type === "local" && Array.isArray(p.command) && p.command.length > 0, "picassoweb entry malformed");
  assert(p.environment && p.environment.CHROME_EXECUTABLE_PATH,
    "CHROME_EXECUTABLE_PATH missing (npx would download a 130 MB Chromium)");
  return names.join(", ");
});

check("STATIC", "4. opencode config", "provider block + env key reference intact (no wholesale replacement)", () => {
  const raw = readText(PATHS.opencodeConfig);
  assert(/"omniroute"/.test(raw), "omniroute provider block missing");
  assert(/\{env:OMNIROUTE_API_KEY\}/.test(raw), "API key no longer referenced via env");
  return "provider block intact, key still env-referenced";
});

/* --- Section 5: registries --- */

check("STATIC", "5. registries", "workspace registry: valid JSON + skill-intelligence entry", () => {
  const j = JSON.parse(readText(PATHS.registryWorkspace));
  assert(j.resources && typeof j.resources === "object", "no resources map");
  assert(j.resources["skill-intelligence"], "skill-intelligence entry missing");
  return `${Object.keys(j.resources).length} entries, skill-intelligence present`;
});

check("STATIC", "5. registries", "global registry: byte-identical to workspace registry", () => {
  assert(sha256(PATHS.registryWorkspace) === sha256(PATHS.registryGlobal), "the two registries have diverged");
  const j = JSON.parse(readText(PATHS.registryGlobal));
  assert(j.resources["skill-intelligence"], "skill-intelligence entry missing in global copy");
  return "byte-identical, entry present in both";
});

/* --- Section 6: documentation + test artifact --- */

check("STATIC", "6. documents", "all five project documents exist", () => {
  const missing = Object.entries(PATHS.docs).filter(([, p]) => !exists(p)).map(([k]) => k);
  assert(missing.length === 0, `missing documents: ${missing.join(", ")} (report is Phase 13)`);
  return "audit, architecture, schema, protocols, report";
});

check("STATIC", "6. documents", "required sections present in each document", () => {
  const need = {
    audit: [/SkillTrace/i, /SkillMem/i, /Agent History/i],
    architecture: [/exact undo list/i, /evidence\.jsonl/],
    schema: [/Tag vocabulary/, /tier:high/],
    protocols: [/\bP4\b/, /\bP7\b/, /evidence:observed/],
    report: [/Honesty matrix/i, /rollback|undo/i],
  };
  const missing = Object.keys(need).filter((k) => !exists(PATHS.docs[k]));
  assert(missing.length === 0, `document(s) not yet written: ${missing.join(", ")} (see previous check)`);
  for (const [k, patterns] of Object.entries(need)) {
    const t = readText(PATHS.docs[k]);
    for (const re of patterns) assert(re.test(t), `${k} document lacks ${re}`);
  }
  return "all section markers present";
});

check("STATIC", "6. test artifact", "skill-intelligence-tests/run-tests.mjs present and complete", () => {
  assert(exists(PATHS.tests), `missing: ${PATHS.tests}`);
  const t = readText(PATHS.tests);
  assert(/PRODUCTION_BASELINE\s*=\s*\d+/.test(t), "no PRODUCTION_BASELINE constant");
  const tests = t.match(/await t\('T\d\d/g) || [];
  assert(tests.length >= 12, `expected >=12 tests, found ${tests.length}`);
  assert(/GUARD production untouched/.test(t), "no production guard test");
  return `${tests.length} numbered tests + production guard`;
});

check("STATIC", "6. test artifact", "no token-shaped secrets in plugin source, installed copy, AGENTS.md", () => {
  const hits = [];
  for (const p of [PATHS.pluginSrc, PATHS.pluginInstalled, PATHS.agentsMd]) {
    for (const n of findSecrets(readText(p))) hits.push(`${path.basename(p)}: ${n}`);
  }
  assert(hits.length === 0, `secret patterns found — ${hits.join("; ")}`);
  return "0 hits across 3 files";
});

/* ====================================================== INTEGRATION CHECKS */

check("INTEGRATION", "7. deployment", "installed copy hash-matches source (deployed = authored)", () => {
  const a = sha256(PATHS.pluginSrc);
  const b = sha256(PATHS.pluginInstalled);
  assert(a === b, `hash mismatch\n         src: ${a}\n         dst: ${b}`);
  return `sha256 ${a.slice(0, 16)}…`;
});

check("INTEGRATION", "7. deployment", "opencode.log: plugin loaded, never failed to load", () => {
  assert(exists(PATHS.opencodeLog), "opencode.log missing");
  const st = fs.statSync(PATHS.opencodeLog);
  const fd = fs.openSync(PATHS.opencodeLog, "r");
  try {
    // Whole file unless huge; tail 20 MiB beyond that (load lines are recent).
    const size = st.size;
    const readLen = size <= 100 * 1024 * 1024 ? size : 20 * 1024 * 1024;
    const start = size - readLen;
    const buf = Buffer.alloc(readLen);
    fs.readSync(fd, buf, 0, readLen, start);
    const text = buf.toString("utf8");
    const loads = (text.match(/msg="loading plugin"[^\n]*skill-intelligence\.ts/g) || []).length;
    const failures = (text.match(/[^\n]*failed to load plugin[^\n]*skill-intelligence[^\n]*/g) || []);
    assert(loads >= 1, "no 'loading plugin' line for skill-intelligence.ts");
    if (failures.length > 0) {
      throw new Error(`${failures.length} failed-load line(s): ${failures[0].slice(0, 160)}`);
    }
    return `${loads} load lines, 0 failures (scanned ${readLen >= size ? "whole log" : "20 MiB tail"})`;
  } finally {
    fs.closeSync(fd);
  }
});

check("INTEGRATION", "8. evidence log", "every line valid JSON with whitelisted keys only", () => {
  assert(exists(PATHS.evidenceLog), "evidence.jsonl missing");
  const lines = readText(PATHS.evidenceLog).split(/\r?\n/).filter((l) => l.trim() !== "");
  assert(lines.length >= 1, "evidence.jsonl is empty");
  lines.forEach((l, i) => {
    let o;
    try {
      o = JSON.parse(l);
    } catch {
      throw new Error(`line ${i + 1} is not valid JSON`);
    }
    const extra = Object.keys(o).filter((k) => !WHITELIST_KEYS.includes(k));
    if (extra.length) throw new Error(`line ${i + 1} has non-whitelisted keys: ${extra.join(", ")}`);
    if (!o.ts || !o.evidence || !o.tool || !o.status) throw new Error(`line ${i + 1} missing ts/evidence/tool/status`);
    if (!["observed", "reflected"].includes(o.evidence)) throw new Error(`line ${i + 1} bad evidence value: ${o.evidence}`);
  });
  return `${lines.length} lines, all whitelisted`;
});

check("INTEGRATION", "8. evidence log", "session rule: present from first capture onward, ses_ format", () => {
  const lines = readText(PATHS.evidenceLog).split(/\r?\n/).filter((l) => l.trim() !== "").map((l) => JSON.parse(l));
  const firstWith = lines.findIndex((o) => o.session !== undefined && o.session !== null);
  assert(firstWith >= 0, "no line carries a session id (P6 citation impossible)");
  const missingAfter = lines.slice(firstWith).filter((o) => !o.session);
  assert(missingAfter.length === 0, `${missingAfter.length} line(s) after first capture lack session`);
  const badFormat = lines.filter((o) => o.session && !/^ses_/.test(o.session));
  assert(badFormat.length === 0, "session value without ses_ prefix");
  return `${lines.length - firstWith} session-bearing lines (L1-L${firstWith} = documented pre-capture prefix)`;
});

check("INTEGRATION", "8. evidence log", "at least one skill-tool event captured (skill loads are observed)", () => {
  const lines = readText(PATHS.evidenceLog).split(/\r?\n/).filter((l) => l.trim() !== "").map((l) => JSON.parse(l));
  const skills = lines.filter((o) => /^skill/.test(o.tool || ""));
  assert(skills.length >= 1, "no skill events recorded");
  const names = [...new Set(skills.map((o) => o.skill).filter(Boolean))];
  return `${skills.length} skill events (skills: ${names.join(", ") || "unnamed"})`;
});

check("INTEGRATION", "8. evidence log", "no token-shaped secrets in the live log", () => {
  const hits = findSecrets(readText(PATHS.evidenceLog));
  assert(hits.length === 0, `secret patterns found: ${hits.join(", ")}`);
  return "0 hits";
});

check("INTEGRATION", "9. memory system", "memorygraph CLI reachable against production DB", () => {
  const r = mg(["stats"]);
  assert(r.status === 0, `exit ${r.status}: ${r.out.slice(0, 200)}`);
  const m = r.out.match(/Total Memories:\s*(\d+)/);
  assert(m, "no Total Memories line in stats output");
  return `${m[1]} memories`;
});

check("INTEGRATION", "9. memory system", "live count == PRODUCTION_BASELINE declared in run-tests.mjs", () => {
  const t = readText(PATHS.tests);
  const m = t.match(/PRODUCTION_BASELINE\s*=\s*(\d+)/);
  assert(m, "could not parse PRODUCTION_BASELINE");
  const declared = Number(m[1]);
  const r = mg(["stats"]);
  const live = Number((r.out.match(/Total Memories:\s*(\d+)/) || [])[1]);
  assert(Number.isFinite(live), "could not parse live count");
  assert(live === declared, `baseline drift: run-tests.mjs declares ${declared}, production has ${live} (update the constant deliberately and disclose, or investigate)`);
  return `both = ${declared}`;
});

check("INTEGRATION", "9. memory system", "six Phase 11 demonstration records present with expected tiers", () => {
  const problems = [];
  for (const rec of DEMO_RECORDS) {
    const r = mg(["get", rec.id]);
    if (r.status !== 0 || !/Memory:/.test(r.out)) {
      problems.push(`${rec.label}: record not found`);
      continue;
    }
    const tags = (r.out.match(/Tags:\s*(.+)/) || [])[1] || "";
    const imp = (r.out.match(/Importance:\s*([\d.]+)/) || [])[1];
    for (const want of rec.expect) {
      if (!tags.split(",").map((s) => s.trim()).includes(want)) problems.push(`${rec.label}: missing tag ${want}`);
    }
    if (imp !== rec.importance) problems.push(`${rec.label}: importance ${imp} != ${rec.importance}`);
  }
  assert(problems.length === 0, problems.join("; "));
  return "6/6 present, tiers + importance match P7 mapping";
});

check("INTEGRATION", "9. memory system", "zero si-test records leaked into production", () => {
  const r = mg(["search", "--tags", "si-test", "--limit", "50"]);
  assert(r.status === 0, `exit ${r.status}`);
  assert(/No memories found/.test(r.out), `si-test records found in production:\n         ${r.out.slice(0, 300)}`);
  return "production clean";
});

check("INTEGRATION", "9. memory system", "no token-shaped secrets in stored demonstration records", () => {
  const hits = [];
  for (const rec of DEMO_RECORDS) {
    const r = mg(["get", rec.id]);
    for (const n of findSecrets(r.out)) hits.push(`${rec.label}: ${n}`);
  }
  assert(hits.length === 0, hits.join("; "));
  return "0 hits across 6 records";
});

check("INTEGRATION", "10. demos", "Demo A + Demo C deliverables: on disk or durable write evidence", () => {
  // Durable-evidence fallback (2026-12-12): OS Temp cleanup deleted both demo
  // files after the 2026-11-20 demonstrations. The bytes are unrecoverable,
  // but evidence.jsonl still carries the successful write events (L38/L50)
  // with exact paths — durable proof the deliverables were produced. A check
  // of durable state must not depend on ephemeral Temp files alone.
  const lines = exists(PATHS.evidenceLog)
    ? readText(PATHS.evidenceLog).split(/\r?\n/).filter((l) => l.trim() !== "").map((l) => JSON.parse(l))
    : [];
  const out = [];
  for (const p of [PATHS.demoA, PATHS.demoC]) {
    if (exists(p)) { out.push(`${path.basename(p)}: on disk`); continue; }
    const hit = lines.find((o) => o.tool === "write" && o.status === "ok" && o.file === p);
    assert(hit, `missing: ${p} AND no successful write event for that exact path in evidence.jsonl`);
    out.push(`${path.basename(p)}: Temp-wiped, write event ${hit.ts} (observed)`);
  }
  return out.join("; ");
});

/* ============================================================= RUNTIME (R) */

const runtime = [
  "R01  12-test suite + production guard (13/13)     = see report (Phase 10 run output)",
  "R02  plugin records real agent-turn events        = see report (Phase 9/11, evidence.jsonl citations)",
  "R03  recall-before-work changes skill selection   = see report (Demo A vs Demo C before/after)",
  "R04  tier lifecycle applied in a live session     = see report (low->medium promotion, failure->failed)",
  "R05  loaded skill is not an executed skill        = see report (bang-motion approval gate held twice)",
];

/* -------------------------------------------------------------- reporting */

const statics = results.filter((r) => r.tier === "STATIC");
const integrations = results.filter((r) => r.tier === "INTEGRATION");

function printBlock(title, rows) {
  let section = "";
  for (const r of rows) {
    if (r.section !== section) {
      section = r.section;
      console.log("\n" + section);
      console.log("-".repeat(74));
    }
    const tag = r.status === "PASS" ? "  PASS  " : "  FAIL  ";
    console.log(`${tag}${r.name}`);
    if (r.detail) console.log(`         -> ${r.detail}`);
  }
}

printBlock("STATIC", statics);
printBlock("INTEGRATION", integrations);

const sPass = statics.filter((r) => r.status === "PASS").length;
const sFail = statics.filter((r) => r.status === "FAIL").length;
const iPass = integrations.filter((r) => r.status === "PASS").length;
const iFail = integrations.filter((r) => r.status === "FAIL").length;

console.log("\n" + "=".repeat(74));
console.log(`STATIC: ${sPass} passed, ${sFail} failed (of ${statics.length})   |   INTEGRATION: ${iPass} passed, ${iFail} failed (of ${integrations.length})`);
console.log("=".repeat(74));

console.log(`
RUNTIME STATUS (not verified by this script — see SKILL-INTELLIGENCE-VALIDATION-REPORT.md):
${runtime.join("\n")}

A green STATIC+INTEGRATION result only means: files, config, protocol text,
deployment parity, log evidence and memory state are in the state required
for the system to work. It is NOT evidence that a live agent follows the
protocol — that is what the runtime demonstrations in the report are for.
`);

process.exit(sFail + iFail ? 1 : 0);
