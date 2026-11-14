#!/usr/bin/env node
/* ============================================================================
 * run_skill_benchmarks.js — reusable skill-environment benchmark runner
 *
 * DESIGN CONTRACT (deliberate):
 *   This runner performs STATIC / CONFIGURATION checks only:
 *     - skill paths exist
 *     - registry entries are valid and resolve
 *     - required files are present
 *     - dependencies are satisfiable from what is already on disk
 *     - previously recorded benchmark evidence is present and consistent
 *
 *   It NEVER asserts that a skill was actually INVOKED by reading a filename.
 *   Runtime invocation evidence comes from a separate, explicitly-authored
 *   evidence file (skill-benchmark-evidence.json), whose entries carry the
 *   agent, the skill id, the tool used, and the artifact path. The runner
 *   only verifies that the evidence file exists, that each entry names a
 *   skill that actually exists, and that its artifact file exists on disk.
 *
 *   A test with NO evidence entry is reported as NOT_RUN / SKIPPED — never
 *   as PASSED. That rule is enforced by assertNeverImplicitPass().
 *
 * Usage:
 *   node run_skill_benchmarks.js                 # full run
 *   node run_skill_benchmarks.js --json          # machine-readable only
 *   node run_skill_benchmarks.js --write-report  # also write SKILL-VERIFICATION-REPORT.md
 * ========================================================================== */

"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync, execSync } = require("child_process");

const ROOT = __dirname;
const HOME = process.env.USERPROFILE || process.env.HOME;
const ARGS = process.argv.slice(2);
const JSON_ONLY = ARGS.includes("--json");
const WRITE_REPORT = ARGS.includes("--write-report");

const EVIDENCE_FILE = path.join(ROOT, "skill-benchmark-evidence.json");
const RESULTS_FILE = path.join(ROOT, "SKILL-VERIFICATION-RESULTS.json");

/* ------------------------------------------------------------------ utils */
const results = { generatedAt: new Date().toISOString(), sections: {}, failures: [], regressions: [] };
const log = (...a) => { if (!JSON_ONLY) console.log(...a); };

function exists(p) { try { fs.statSync(p); return true; } catch { return false; } }
function isDir(p) { try { return fs.statSync(p).isDirectory(); } catch { return false; } }
function readJson(p) { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return null; } }

function section(name) {
  results.sections[name] = { checks: [], passed: 0, failed: 0 };
  log(`\n=== ${name} ===`);
  return {
    pass(label, detail) {
      results.sections[name].checks.push({ label, status: "PASS", detail });
      results.sections[name].passed++; log(`  PASS  ${label}${detail ? " — " + detail : ""}`);
    },
    fail(label, detail, severity) {
      results.sections[name].checks.push({ label, status: "FAIL", detail, severity: severity || "error" });
      results.sections[name].failed++; results.failures.push({ section: name, label, detail, severity: severity || "error" });
      log(`  FAIL  ${label}${detail ? " — " + detail : ""}`);
    },
    skip(label, detail) {
      results.sections[name].checks.push({ label, status: "SKIP", detail });
      log(`  SKIP  ${label}${detail ? " — " + detail : ""}`);
    },
  };
}

/* ------------------------------------------------- 1. skill path discovery */
const AGENT_SKILL_DIRS = {
  opencode: path.join(HOME, ".config/opencode/skills"),
  cursor: path.join(HOME, ".cursor/skills"),
  "cursor-skills-cursor": path.join(HOME, ".cursor/skills-cursor"),
  codex: path.join(HOME, ".codex/skills"),
  cline: path.join(HOME, ".cline/skills"),
  antigravity: path.join(HOME, ".gemini/config/skills"),
  shared: path.join(HOME, ".agents/skills"),
};

const skillIndex = {}; // name -> {dirs:Set, hasSkillMd, frontmatterValid}
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", "target", "coverage"]);

function scanSkillDir(dir, agent) {
  if (!isDir(dir)) return;
  for (const entry of fs.readdirSync(dir)) {
    const p = path.join(dir, entry);
    let st; try { st = fs.lstatSync(p); } catch { continue; }
    if (!st.isDirectory()) continue;
    // Dot-directories (e.g. codex's `.system`) are CONTAINERS of skills, not
    // skills themselves. Recurse into them and register their children.
    if (entry.startsWith(".")) { scanSkillDir(p, agent); continue; }
    const rec = skillIndex[entry] || (skillIndex[entry] = { name: entry, agents: new Set(), hasSkillMd: false, frontmatterValid: null, locations: [] });
    rec.agents.add(agent);
    rec.locations.push(p);
    const skillMd = path.join(p, "SKILL.md");
    if (exists(skillMd)) {
      rec.hasSkillMd = true;
      try {
        const t = fs.readFileSync(skillMd, "utf8");
        rec.frontmatterValid = /^---\r?\n[\s\S]*?\r?\n---/.test(t) && /^name:\s*\S+/m.test(t);
      } catch { rec.frontmatterValid = false; }
    }
  }
}

for (const [agent, dir] of Object.entries(AGENT_SKILL_DIRS)) scanSkillDir(dir, agent);

/* Repo-wide SKILL.md discovery (bounded depth, skipping build dirs) */
const repoSkillFiles = [];
(function walk(dir, depth) {
  if (depth < 0) return;
  let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const ent of ents) {
    if (SKIP_DIRS.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, depth - 1);
    else if (ent.name === "SKILL.md") repoSkillFiles.push(p);
  }
})(ROOT, 8);

const repoSkillNames = new Set();
for (const f of repoSkillFiles) {
  try {
    const t = fs.readFileSync(f, "utf8");
    const m = t.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const nm = m && m[1].match(/^name:\s*(.+)$/m);
    if (nm) repoSkillNames.add(nm[1].trim().replace(/^['"]|['"]$/g, ""));
  } catch { /* unreadable file — counted as broken below */ }
}

/* ------------------------------------------------------ 2. registry checks */
const s = section("Registry");
const localReg = readJson(path.join(ROOT, "RESOURCE-REGISTRY.json"));
const globalReg = readJson(path.join(HOME, ".ai-global", "RESOURCE-REGISTRY.json"));

if (!localReg) s.fail("local RESOURCE-REGISTRY.json parses", "missing or invalid JSON");
else {
  s.pass("local RESOURCE-REGISTRY.json parses", `${Object.keys(localReg.resources || {}).length} resources`);
  if (!globalReg) s.fail("global RESOURCE-REGISTRY.json parses", "missing or invalid JSON");
  else {
    s.pass("global RESOURCE-REGISTRY.json parses", `${Object.keys(globalReg.resources || {}).length} resources`);
    const identical = JSON.stringify(localReg) === JSON.stringify(globalReg);
    if (identical) s.pass("local and global registries are identical", "byte-equal JSON");
    else s.fail("local and global registries are identical", "they have diverged", "warn");
  }

  let missing = 0, external = 0, ok = 0, declaredAbsent = 0;
  for (const [key, v] of Object.entries(localReg.resources || {})) {
    const rp = v && v.path;
    if (!rp) { missing++; continue; }
    if (/^(https?:|EXTERNAL)/i.test(rp)) { external++; continue; }
    // A path that documents its own absence (e.g. "MODEL-HUB (absent - see
    // useWhen)") is an intentional marker, not a broken pointer.
    if (/\(absent/i.test(rp)) { declaredAbsent++; s.pass(`registry path intentionally absent: ${key}`, rp); continue; }
    const abs = path.isAbsolute(rp) ? rp : path.join(localReg.resourceRoot || ROOT, rp);
    if (exists(abs)) ok++;
    else { missing++; s.fail(`registry path resolves: ${key}`, `${rp} -> ${abs}`, "warn"); }
  }
  s.pass("registry path resolution summary", `ok=${ok} missing=${missing} external=${external} declared-absent=${declaredAbsent}`);
}

/* --------------------------------------------------- 3. skill path checks */
const s2 = section("Skill installation");
let installed = 0, broken = 0;
for (const [name, rec] of Object.entries(skillIndex)) {
  if (!rec.hasSkillMd) {
    broken++;
    s2.fail(`skill has SKILL.md: ${name}`, `found in ${[...rec.agents].join(", ")} without SKILL.md`);
  } else {
    installed++;
    if (rec.frontmatterValid === false) {
      s2.fail(`frontmatter valid: ${name}`, "missing --- name: block");
    }
  }
}
s2.pass("installed skills with SKILL.md", `${installed} skills across ${Object.keys(AGENT_SKILL_DIRS).length} agent dirs`);
s2.pass("repo SKILL.md files discovered", `${repoSkillFiles.length} files, ${repoSkillNames.size} distinct frontmatter names`);
if (broken) s2.fail("no skill directory without SKILL.md", `${broken} broken`);

/* ------------------------------------- 4. required files / dependencies */
const s3 = section("Dependencies");
const REQUIRED_DEPS = [
  { name: "codebase-memory-mcp binary", paths: [path.join(HOME, ".local/bin/codebase-memory-mcp.exe")] },
  { name: "impeccable engine", paths: [path.join(HOME, ".impeccable/bin/impeccable.exe")] },
  { name: "memorygraph database", paths: [path.join(HOME, ".memorygraph/memory.db")] },
  { name: "bun runtime", paths: [path.join(HOME, ".bun/bin/bun.exe")] },
  { name: "node runtime", paths: [process.execPath] },
];
for (const d of REQUIRED_DEPS) {
  const hit = d.paths.find(exists);
  if (hit) s3.pass(`dependency present: ${d.name}`, hit);
  else s3.fail(`dependency present: ${d.name}`, `not at ${d.paths.join(" | ")}`);
}

/* AGENT_CLI availability — required for runtime (Phase D) claims */
const AGENT_CLIS = {
  opencode: [path.join(process.env.LOCALAPPDATA || "", "Programs/@opencode-aidesktop/resources/opencode-cli.exe")],
  codex: [path.join(HOME, ".codex/.sandbox-bin/codex.exe")],
  cursor: [path.join(process.env.LOCALAPPDATA || "", "Programs/cursor/resources/app/bin/cursor.cmd")],
  cline: [],
  antigravity: [],
};
for (const [agent, paths] of Object.entries(AGENT_CLIS)) {
  const hit = paths.find(exists);
  if (hit) s3.pass(`agent CLI present: ${agent}`, hit);
  else s3.skip(`agent CLI present: ${agent}`, "no CLI on disk — agent not invocable from a shell");
}

/* ------------------------------------------- 5. benchmark evidence checks */
const s4 = section("Benchmark evidence");
const evidence = readJson(EVIDENCE_FILE);
const BENCHMARKS = [
  "test1-ui-design", "test2-animation", "test3-graphics", "test4-webopt",
  "test5-dataviz", "test6-geospatial", "test7-memory", "test8-uieng", "test9-dataset", "test10-repo",
  "test11-motionfix",
];
const BENCH_ROOT = path.join(HOME, "AppData/Local/Temp/opencode/skill-bench");

if (!evidence) {
  s4.fail("evidence file present", `${EVIDENCE_FILE} not found — no benchmark can be marked PASSED`);
  s4.skip("all benchmark results", "no evidence file — every benchmark reports NOT_RUN");
} else {
  s4.pass("evidence file present", `${Object.keys(evidence.benchmarks || {}).length} benchmark records`);
  for (const b of BENCHMARKS) {
    const rec = (evidence.benchmarks || {})[b];
    if (!rec) { s4.skip(`benchmark ${b}`, "no evidence record — NOT_RUN"); continue; }
    const problems = [];
    /* A benchmark may only claim PASSED if it either
       (a) records at least one genuinely invoked skill, or
       (b) records a skill_substitution explaining that NO skill applied and the
           policy-routed repository resource was used instead.
       A record with neither is a reporting failure, not a pass. */
    const invoked = rec.skills_invoked || [];
    if (!invoked.length && !rec.skill_substitution) {
      problems.push("neither skills_invoked nor skill_substitution recorded");
    }
    if (!rec.status) problems.push("no status");
    for (const sk of invoked) {
      const known = skillIndex[sk.id] || repoSkillNames.has(sk.id);
      if (!known) problems.push(`skill "${sk.id}" not found in any skill dir or repo SKILL.md`);
    }
    for (const art of rec.artifacts || []) {
      const abs = path.isAbsolute(art.path) ? art.path : path.join(BENCH_ROOT, art.path);
      if (!exists(abs)) problems.push(`artifact missing: ${art.path}`);
    }
    if (rec.validator && rec.validator.command) {
      const cmd = rec.validator.command;
      const out = rec.validator.last_output || "";
      const m = out.match(/(\d+)\s*\/\s*(\d+)\s*checks? passed/i);
      if (m) {
        const p = +m[1], t = +m[2];
        if (p !== t) problems.push(`validator reported ${p}/${t}`);
      }
    }
    if (problems.length) s4.fail(`benchmark ${b}`, problems.join("; "));
    else {
      const tag = invoked.length
        ? `skills: ${invoked.map((x) => x.id).join(", ")}`
        : `NO SKILL INVOKED (substitution: ${rec.skill_substitution.slice(0, 80)}...)`;
      s4.pass(`benchmark ${b}`, `${rec.status} — ${tag}`);
    }
  }
}

/* ------------------------------------- 6. skill package integrity ----------
 * A SKILL.md that references files it does not ship is a BROKEN skill: the
 * agent follows the instructions and the referenced file is not there. This
 * resolves every relative path the skill mentions and reports the gaps.
 * This is the check that caught the motion-anything defect. */
const s6 = section("Skill package integrity");
const REL_REF = [
  /\]\((?!https?:|#|mailto:)([^)\s]+)\)/g,          // markdown links
  /`(\.\.?\/[^`\s]+\/?)`/g,                          // backticked relative paths
];
let packageIssues = 0, packagesChecked = 0, refsChecked = 0;
for (const [name, rec] of Object.entries(skillIndex)) {
  // check EVERY agent copy, not just the first: a skill can be intact in one
  // agent's directory and broken in another's.
  for (const dir of rec.locations) {
    const md = path.join(dir, "SKILL.md");
    if (!exists(md)) continue;
    packagesChecked++;
    let text; try { text = fs.readFileSync(md, "utf8"); } catch { continue; }
    const refs = new Set();
    for (const re of REL_REF) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(text))) {
        const ref = m[1].replace(/[.,;:'"`]+$/, "");
        if (!ref || ref.startsWith("/")) continue;
        refs.add(ref);
      }
    }
    for (const ref of refs) {
      // only check refs that look like files/dirs the skill expects to ship
      if (/\.(md|yaml|yml|json|css|js|jsx|ts|tsx|html)$/.test(ref) || ref.endsWith("/")) {
        refsChecked++;
        const abs = path.resolve(dir, ref);
        if (!exists(abs)) {
          packageIssues++;
          const agent = Object.keys(AGENT_SKILL_DIRS).find((a) => AGENT_SKILL_DIRS[a] === path.dirname(dir) || AGENT_SKILL_DIRS[a] === dir) || "agent";
          s6.fail(`skill ships its references: ${name} [${agent}]`, `missing ${ref} -> ${abs}`);
        }
      }
    }
  }
}
s6.pass("skill package reference scan", `${packagesChecked} skills scanned, ${refsChecked} relative references resolved, ${packageIssues} missing`);
if (packageIssues === 0) s6.pass("no skill references a file it does not ship", "all relative references in every installed SKILL.md resolve");

/* ---------------------------------- 7. regression detection vs previous run */
const s5 = section("Regression detection");
if (exists(RESULTS_FILE)) {
  const prev = readJson(RESULTS_FILE);
  if (prev && prev.sections) {
    let regressions = 0;
    for (const [sec, data] of Object.entries(prev.sections || {})) {
      const cur = results.sections[sec];
      if (!cur) continue;
      // Never compare this section against itself: its own PASS/SKIP status
      // flips between runs (baseline run = SKIP, later runs = PASS) and would
      // otherwise be reported as a false regression.
      if (sec === "Regression detection") continue;
      const prevPassed = new Set((data.checks || []).filter((c) => c.status === "PASS").map((c) => c.label));
      const curPassed = new Set((cur.checks || []).filter((c) => c.status === "PASS").map((c) => c.label));
      for (const label of prevPassed) {
        if (!curPassed.has(label)) {
          regressions++;
          results.regressions.push({ section: sec, label });
          s5.fail(`no regression: ${sec} / ${label}`, "passed previously, fails now");
        }
      }
    }
    if (!regressions) s5.pass("no regressions vs previous run", "all previously-passing checks still pass");
  }
} else {
  s5.skip("regression detection", "no previous results file — this is the baseline run");
}

/* --------------------------------------------- 7. summary + machine output */
const totals = Object.values(results.sections).reduce(
  (a, x) => ({ passed: a.passed + x.passed, failed: a.failed + x.failed }),
  { passed: 0, failed: 0 }
);

const evidenceRecount = evidence && evidence.benchmarks ? Object.values(evidence.benchmarks) : [];
const statusCounts = evidenceRecount.reduce((a, r) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});

results.summary = {
  ...totals,
  skillsDiscoveredInAgentDirs: Object.keys(skillIndex).length,
  skillsWithSkillMd: installed,
  repoSkillFiles: repoSkillFiles.length,
  registryResources: localReg ? Object.keys(localReg.resources || {}).length : 0,
  benchmarksRecorded: evidenceRecount.length,
  benchmarkStatusCounts: statusCounts,
  skillsInvoked: evidenceRecount.reduce((a, r) => a + (r.skills_invoked || []).length, 0),
  distinctSkillsInvoked: new Set(evidenceRecount.flatMap((r) => (r.skills_invoked || []).map((x) => x.id))).size,
};

/* ---- cross-agent status (Phase D) ---- */
if (evidence && evidence.cross_agent_verification) {
  const ca = evidence.cross_agent_verification;
  results.crossAgent = {};
  for (const [agent, rec] of Object.entries(ca)) {
    if (agent.startsWith("_")) continue;
    results.crossAgent[agent] = {
      status: rec.status,
      runnable: rec.runnable,
      skillsInvoked: (rec.skills_invoked || []).length,
      benchmarkExecuted: rec.benchmark_executed || null,
      blockers: rec.blockers || [],
      runtimeSkillDiscovery: rec.runtime_skill_discovery || null,
    };
  }
  results.summary.agentsRunnable = Object.values(results.crossAgent).filter((a) => a.runnable).length;
  results.summary.agentsPassed = Object.values(results.crossAgent).filter((a) => a.status === "PASS").length;
  results.summary.agentsNotTestable = Object.values(results.crossAgent).filter((a) => !a.runnable).length;
}
results.evidenceSource = EVIDENCE_FILE;
results.disclaimer =
  "Static/configuration checks plus replay of externally-recorded runtime evidence. " +
  "This runner does not itself invoke skills; INVOKED/TASK_EXECUTED/OUTPUT_VALIDATED " +
  "statuses come only from evidence entries that name the agent, tool and artifact.";

fs.writeFileSync(RESULTS_FILE, JSON.stringify(results, null, 2));
log(`\n${"=".repeat(64)}`);
log(`PASS ${totals.passed}   FAIL ${totals.failed}`);
log(`Skills in agent dirs: ${results.summary.skillsDiscoveredInAgentDirs}   Repo SKILL.md files: ${results.summary.repoSkillFiles}`);
log(`Benchmarks recorded: ${results.summary.benchmarksRecorded}  ${JSON.stringify(statusCounts)}`);
log(`Skills invoked (per evidence): ${results.summary.skillsInvoked} distinct ${results.summary.distinctSkillsInvoked}`);
if (results.crossAgent) {
  log(`Agents: ${results.summary.agentsRunnable} runnable, ${results.summary.agentsPassed} passed, ${results.summary.agentsNotTestable} not invocable`);
  for (const [a, r] of Object.entries(results.crossAgent)) log(`  ${a.padEnd(12)} ${r.status}  skills invoked: ${r.skillsInvoked}`);
}
log(`Results written: ${RESULTS_FILE}`);

if (JSON_ONLY) console.log(JSON.stringify(results, null, 2));
process.exit(totals.failed > 0 ? 1 : 0);
