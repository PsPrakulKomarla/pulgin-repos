#!/usr/bin/env node
/**
 * validate_opencode_bang_motion.js
 * ---------------------------------------------------------------------------
 * Static configuration validator for the Bang Motion -> OpenCode integration.
 *
 * IMPORTANT — what this script is and is NOT:
 *   STATIC CHECKS (this script):
 *     verifies files exist, git remote/commit, YAML frontmatter validity,
 *     skill ID, relative-path resolution, registry JSON, config keys,
 *     duplicate skill IDs, routing-rule presence.
 *   RUNTIME CHECKS (this script does NOT do these):
 *     OpenCode discovery, skill-tool loading, activation/exclusion/collaboration
 *     tests require a live OpenCode session. Those results are recorded by hand
 *     in BANG-MOTION-OPENCODE-INTEGRATION.md (Tests A-F) and are never
 *     auto-asserted here. Passing this script does NOT prove OpenCode loads
 *     the skill; it proves the configuration that makes loading possible.
 *
 * Usage:  node validate_opencode_bang_motion.js
 * Exit:   0 = all static checks pass, 1 = at least one failure
 */

"use strict";

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

/* ---------------------------------------------------------------- config -- */

const PATHS = {
  repo: "C:\\Users\\prakul\\Desktop\\pulgin repos\\bang-motion",
  skillDir: "C:\\Users\\prakul\\.config\\opencode\\skills\\bang-motion",
  skillEntry: "C:\\Users\\prakul\\.config\\opencode\\skills\\bang-motion\\SKILL.md",
  opencodeConfig: "C:\\Users\\prakul\\.config\\opencode\\opencode.jsonc",
  opencodeInstructions: "C:\\Users\\prakul\\.config\\opencode\\AGENTS.md",
  registryWorkspace: "C:\\Users\\prakul\\Desktop\\pulgin repos\\RESOURCE-REGISTRY.json",
  registryGlobal: "C:\\Users\\prakul\\.ai-global\\RESOURCE-REGISTRY.json",
  docs: "C:\\Users\\prakul\\Desktop\\pulgin repos\\BANG-MOTION-OPENCODE-INTEGRATION.md",
};

const EXPECTED = {
  skillId: "bang-motion",
  remote: "https://github.com/bangtutorial/bang-motion.git",
  remoteAlt: "https://github.com/bangtutorial/bang-motion", // without .git
  requiredFrontmatterKeys: ["name", "description", "license"],
};

/* --------------------------------------------------------------- helpers -- */

const results = [];
function check(section, name, fn) {
  try {
    const detail = fn();
    results.push({ section, name, status: "PASS", detail: detail || "" });
  } catch (err) {
    results.push({ section, name, status: "FAIL", detail: err.message });
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
function exists(p) {
  return fs.existsSync(p);
}

/** Minimal YAML frontmatter parser (handles scalars, folded blocks, nesting). */
function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) throw new Error("no YAML frontmatter delimited by --- found");
  const text = m[1];
  const fm = {};
  let currentKey = null;
  let inNested = false;
  let folded = false;
  let foldBuf = [];

  for (const line of text.split(/\r?\n/)) {
    if (folded) {
      if (/^\s{2,}\S/.test(line)) {
        foldBuf.push(line.trim());
        continue;
      }
      fm[currentKey] = foldBuf.join(" ");
      folded = false;
      currentKey = null;
    }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (kv) {
      currentKey = kv[1];
      const val = kv[2].trim();
      inNested = /^\s/.test(line);
      if (val === "" || val === "|" || val === ">" || val === "|-" || val === ">-") {
        // either a nested map follows, or a folded/literal block
        if (val === ">" || val === ">-" || val === "|" || val === "|-") {
          folded = val.startsWith(">");
          foldBuf = [];
        }
        continue;
      }
      fm[currentKey] = val.replace(/^["']|["']$/g, "");
      continue;
    }
    if (currentKey && /^\s+\S/.test(line) && !folded) {
      // nested map entry — record parent as object marker
      if (!(currentKey in fm) || typeof fm[currentKey] === "string") {
        fm[currentKey] = fm[currentKey] || {};
      }
      const nk = line.trim().match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
      if (nk) fm[currentKey][nk[1]] = nk[2].replace(/^["']|["']$/g, "");
      inNested = true;
      continue;
    }
  }
  if (folded && currentKey) fm[currentKey] = foldBuf.join(" ");
  return { frontmatter: fm, raw: text };
}

function readText(p) {
  return fs.readFileSync(p, "utf8");
}

function runGit(args, cwd) {
  return execSync(`git ${args}`, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

/** Recursively find every directory containing a SKILL.md under known sources. */
function collectSkillIds() {
  const roots = [
    "C:\\Users\\prakul\\.config\\opencode\\skills",
    "C:\\Users\\prakul\\.agents\\skills",
    "C:\\Users\\prakul\\.claude\\skills",
    path.join(process.cwd(), ".opencode", "skills"),
    path.join(process.cwd(), ".agents", "skills"),
  ];
  const byId = new Map(); // id -> [dirs]
  function walk(dir, depth) {
    if (depth > 4 || !exists(dir)) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (!e.isDirectory() && !e.isSymbolicLink()) continue;
      const p = path.join(dir, e.name);
      if (exists(path.join(p, "SKILL.md"))) {
        let canonical = p;
        try { canonical = fs.realpathSync(p); } catch { /* leave as-is */ }
        if (!byId.has(e.name)) byId.set(e.name, new Set());
        byId.get(e.name).add(canonical);
        // still recurse: nested skills (e.g. motion-anything/decision)
      }
      walk(p, depth + 1);
    }
  }
  for (const r of roots) walk(r, 0);
  // Convert Sets back to Arrays so callers see distinct realpath targets only.
  return new Map([...byId.entries()].map(([k, set]) => [k, [...set]]));
}

/* =========================================================== STATIC CHECKS */

console.log("=".repeat(74));
console.log("BANG MOTION -> OPENCODE  ::  STATIC CONFIGURATION VALIDATION");
console.log("=".repeat(74));
console.log(
  "\nNOTE: this script performs STATIC checks only. It cannot prove OpenCode\n" +
    "discovered or loaded the skill at runtime — see Tests A-F in\n" +
    "BANG-MOTION-OPENCODE-INTEGRATION.md for runtime evidence.\n"
);

/* --- Section 1: repository --- */

check("1. repository", "bang-motion repository exists", () => {
  assert(exists(PATHS.repo), `missing: ${PATHS.repo}`);
  return PATHS.repo;
});

check("1. repository", "git remote origin is the official URL", () => {
  const url = runGit("config --get remote.origin.url", PATHS.repo);
  const norm = url.replace(/\.git$/, "");
  const ok = norm === EXPECTED.remote.replace(/\.git$/, "");
  assert(ok, `remote is "${url}", expected "${EXPECTED.remote}"`);
  return url;
});

check("1. repository", "repository has a resolvable commit", () => {
  const sha = runGit("rev-parse HEAD", PATHS.repo);
  assert(/^[0-9a-f]{40}$/.test(sha), `unexpected HEAD: ${sha}`);
  return sha;
});

check("1. repository", "upstream LICENSE present with attribution", () => {
  const lic = path.join(PATHS.repo, "LICENSE");
  assert(exists(lic), "LICENSE missing");
  const t = readText(lic);
  assert(/MIT License/i.test(t), "LICENSE is not MIT");
  assert(/Copyright \(c\) \d{4} Bang Tutorial/.test(t), "copyright line not found");
  return t.split(/\r?\n/)[0].trim();
});

/* --- Section 2: skill installation --- */

check("2. skill installation", "skill entry point exists", () => {
  assert(exists(PATHS.skillEntry), `missing: ${PATHS.skillEntry}`);
  const st = fs.statSync(PATHS.skillEntry);
  assert(st.size > 0, "SKILL.md is empty");
  return `${st.size} bytes`;
});

check("2. skill installation", "YAML frontmatter is valid", () => {
  const raw = readText(PATHS.skillEntry);
  const { frontmatter } = parseFrontmatter(raw);
  const missing = EXPECTED.requiredFrontmatterKeys.filter((k) => !(k in frontmatter));
  assert(missing.length === 0, `missing frontmatter keys: ${missing.join(", ")}`);
  return `keys: ${Object.keys(frontmatter).join(", ")}`;
});

check("2. skill installation", "skill ID is exactly 'bang-motion'", () => {
  const raw = readText(PATHS.skillEntry);
  const { frontmatter } = parseFrontmatter(raw);
  assert(
    frontmatter.name === EXPECTED.skillId,
    `frontmatter name = "${frontmatter.name}", expected "${EXPECTED.skillId}"`
  );
  const dirName = path.basename(PATHS.skillDir);
  assert(dirName === EXPECTED.skillId, `directory name "${dirName}" != skill ID`);
  return `name=${frontmatter.name}, dir=${dirName}`;
});

check("2. skill installation", "description carries ACTIVATE / DO-NOT-ACTIVATE criteria", () => {
  const raw = readText(PATHS.skillEntry);
  assert(/ACTIVATE for/.test(raw), "no 'ACTIVATE for' criteria in description");
  assert(/DO NOT ACTIVATE for/.test(raw), "no 'DO NOT ACTIVATE for' criteria in description");
  return "activation + exclusion criteria present";
});

check("2. skill installation", "upstream attribution preserved", () => {
  const raw = readText(PATHS.skillEntry);
  for (const needle of ["license: MIT", "author: Bang Tutorial", "bangtutorial/bang-motion"]) {
    assert(raw.includes(needle), `attribution missing: ${needle}`);
  }
  return "license, author, homepage present";
});

check("2. skill installation", "all referenced supporting files resolve (relative paths)", () => {
  const raw = readText(PATHS.skillEntry);
  const refs = [
    ...new Set(raw.match(/(?:assets|references|scripts|docs)\/[A-Za-z0-9_\-.\/]+/g) || []),
  ].map((s) => s.replace(/[.,;:)]+$/, ""));
  assert(refs.length > 0, "no supporting-file references found");
  const missing = refs.filter((r) => !exists(path.join(PATHS.skillDir, r)));
  assert(missing.length === 0, `missing supporting files: ${missing.join(", ")}`);
  return `${refs.length}/${refs.length} references resolve`;
});

check("2. skill installation", "SKILL.md uses no absolute or parent-escaping paths", () => {
  const raw = readText(PATHS.skillEntry);
  const abs = raw.match(/[A-Za-z]:\\\\|\\\\\\\\|\/Users\//g) || [];
  const up = (raw.match(/\.\.\//g) || []).length;
  assert(abs.length === 0, `absolute paths found: ${abs.join(", ")}`);
  assert(up === 0, `${up} parent-directory escapes (../) found`);
  return "0 absolute paths, 0 path escapes";
});

check("2. skill installation", "installed copy matches canonical clone", () => {
  if (!exists(PATHS.repo)) return "repo absent — parity not applicable";
  function hashTree(root) {
    const out = [];
    (function walk(d) {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        if (e.name === ".git") continue;
        const p = path.join(d, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.isFile() && !/\.bak-/.test(e.name)) out.push(p);
      }
    })(root);
    return out;
  }
  const src = hashTree(PATHS.repo);
  const dst = new Set(hashTree(PATHS.skillDir));
  const onlySrc = src.filter((p) => !dst.has(path.join(PATHS.skillDir, path.relative(PATHS.repo, p))));
  // SKILL.md description is intentionally augmented locally; it is the one allowed delta
  const unexpected = onlySrc.filter((p) => path.basename(p) !== "SKILL.md");
  assert(
    unexpected.length === 0,
    `files in clone missing from install: ${unexpected.map((p) => path.relative(PATHS.repo, p)).join(", ")}`
  );
  return `${src.length} source files present in install (SKILL.md description intentionally augmented)`;
});

/* --- Section 3: duplicate skill IDs --- */

check("3. duplicates", "no duplicate 'bang-motion' skill ID across sources", () => {
  const byId = collectSkillIds();
  const dirs = byId.get(EXPECTED.skillId) || [];
  assert(
    dirs.length <= 1,
    `duplicate skill ID found in ${dirs.length} locations:\n      ${dirs.join("\n      ")}`
  );
  if (dirs.length === 0) return "skill not installed anywhere (not yet INSTALLED)";
  return `single install: ${dirs[0]}`;
});

/* --- Section 4: OpenCode configuration --- */

check("4. opencode config", "opencode.jsonc exists and is parseable (JSONC)", () => {
  assert(exists(PATHS.opencodeConfig), "opencode.jsonc missing");
  const raw = readText(PATHS.opencodeConfig).replace(/^\uFEFF/, "");
  // strip // and /* */ comments (JSONC) without disturbing strings
  const stripped = raw
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split(/\r?\n/)
    .map((l) => l.replace(/(^|[^:])\/\/.*$/, "$1"))
    .join("\n");
  const j = JSON.parse(stripped);
  return `top-level keys: ${Object.keys(j).join(", ")}`;
});

check("4. opencode config", "skill source: built-in default OR explicit 'skills' key", () => {
  const raw = readText(PATHS.opencodeConfig).replace(/^\uFEFF/, "");
  const j = JSON.parse(
    raw.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).map((l) => l.replace(/(^|[^:])\/\/.*$/, "$1")).join("\n")
  );
  if (Array.isArray(j.skills) && j.skills.length) {
    const covers = j.skills.some((s) => String(s).replace(/\\/g, "/").endsWith(".config/opencode/skills"));
    assert(covers, "'skills' key present but does not cover ~/.config/opencode/skills");
    return `explicit skills source: ${JSON.stringify(j.skills)}`;
  }
  // no key: rely on built-in default discovery of ~/.config/opencode/skills
  const parent = path.dirname(PATHS.skillDir);
  assert(exists(parent), `default skill source dir missing: ${parent}`);
  const siblings = fs.readdirSync(parent, { withFileTypes: true }).filter((e) => e.isDirectory() || e.isSymbolicLink());
  assert(siblings.length > 0, "default skill source contains no skills (discovery cannot be demonstrated)");
  return `no 'skills' key needed — built-in default source active with ${siblings.length} skill dirs (e.g. ${siblings[0].name})`;
});

check("4. opencode config", "no permission rule blocks the skill tool", () => {
  const raw = readText(PATHS.opencodeConfig);
  const block = raw.match(/"permission"[\s\S]{0,800}/);
  if (!block) return "no permission block — skill tool unrestricted (nothing to weaken)";
  assert(!/"skill"\s*:\s*"ask"|"skill"\s*:\s*"deny"|"skill"\s*:\s*false/.test(block[0]), "permission block restricts 'skill'");
  return "permission block present but does not restrict 'skill'";
});

check("4. opencode config", "MCP servers unchanged (2 expected)", () => {
  const raw = readText(PATHS.opencodeConfig);
  const names = [...raw.matchAll(/"codebase-memory-mcp"|"assemblyai-docs"/g)].map((m) => m[0]);
  const uniq = [...new Set(names)];
  assert(uniq.length === 2, `expected 2 MCP entries, found: ${uniq.join(", ") || "none"}`);
  return uniq.join(", ");
});

check("4. opencode config", "provider / API key configuration untouched", () => {
  const raw = readText(PATHS.opencodeConfig);
  assert(/"omniroute"/.test(raw), "omniroute provider block missing (was present before integration)");
  assert(/\{env:OMNIROUTE_API_KEY\}/.test(raw), "API key no longer referenced via env (unexpected change)");
  return "provider block intact, key still env-referenced (no literal key added)";
});

/* --- Section 5: routing rule --- */

check("5. routing", "OpenCode AGENTS.md contains the bang-motion routing rule", () => {
  assert(exists(PATHS.opencodeInstructions), "AGENTS.md missing");
  const raw = readText(PATHS.opencodeInstructions);
  assert(/\| .*`bang-motion` \|/.test(raw), "no routing-table row referencing `bang-motion`");
  assert(/Cinematic motion graphics \(bang-motion\)/.test(raw), "no 'Cinematic motion graphics (bang-motion)' section");
  assert(/motion-anything/.test(raw), "routing does not point ordinary UI animation at motion-anything");
  return "table row + dedicated section present";
});

/* --- Section 6: registries --- */

check("6. registries", "workspace registry: valid JSON + bang-motion entry", () => {
  const j = JSON.parse(readText(PATHS.registryWorkspace));
  assert(j.resources && typeof j.resources === "object", "no resources map");
  const n = Object.keys(j.resources).length;
  assert(j.resources["bang-motion"], "bang-motion entry missing");
  return `${n} entries, bang-motion present`;
});

check("6. registries", "global registry: valid JSON + bang-motion entry", () => {
  const j = JSON.parse(readText(PATHS.registryGlobal));
  assert(j.resources && typeof j.resources === "object", "no resources map");
  const n = Object.keys(j.resources).length;
  assert(j.resources["bang-motion"], "bang-motion entry missing");
  return `${n} entries, bang-motion present`;
});

check("6. registries", "registry paths resolve on disk", () => {
  const j = JSON.parse(readText(PATHS.registryWorkspace));
  const e = j.resources["bang-motion"];
  assert(e, "bang-motion entry missing");
  const entryPoint = e.skill && e.skill.entryPoint;
  assert(entryPoint && exists(entryPoint), `skill.entryPoint does not resolve: ${entryPoint}`);
  const repoPath = e.path ? path.join("C:\\Users\\prakul\\Desktop\\pulgin repos", e.path) : null;
  assert(repoPath && exists(repoPath), `repo path does not resolve: ${repoPath}`);
  return `entryPoint + repo path both resolve`;
});

check("6. registries", "both registries still identical to each other", () => {
  const crypto = require("crypto");
  const h = (p) => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
  assert(h(PATHS.registryWorkspace) === h(PATHS.registryGlobal), "the two registries have diverged");
  return "byte-identical";
});

/* --- Section 7: documentation (created by §9 of the integration) --- */

check("7. docs", "integration document exists", () => {
  assert(exists(PATHS.docs), `missing: ${PATHS.docs}`);
  const t = readText(PATHS.docs);
  for (const s of ["Installation", "Routing", "Runtime", "Update", "Rollback"]) {
    assert(new RegExp(s, "i").test(t), `document lacks a "${s}" section`);
  }
  return `${fs.statSync(PATHS.docs).size} bytes`;
});

check("7. docs", "license/attribution stated in documentation", () => {
  const t = readText(PATHS.docs);
  assert(/MIT/i.test(t) && /Bang Tutorial/i.test(t), "doc does not state MIT license + Bang Tutorial attribution");
  return "MIT + Bang Tutorial cited";
});

/* -------------------------------------------------------------- reporting */

const pass = results.filter((r) => r.status === "PASS").length;
const fail = results.filter((r) => r.status === "FAIL").length;

let section = "";
for (const r of results) {
  if (r.section !== section) {
    section = r.section;
    console.log("\n" + section);
    console.log("-".repeat(74));
  }
  const tag = r.status === "PASS" ? "  PASS  " : "  FAIL  ";
  console.log(`${tag}${r.name}`);
  if (r.detail) console.log(`         -> ${r.detail}`);
}

console.log("\n" + "=".repeat(74));
console.log(`STATIC CHECKS: ${pass} passed, ${fail} failed (of ${results.length})`);
console.log("=".repeat(74));

console.log(`
RUNTIME STATUS (not verified by this script — see BANG-MOTION-OPENCODE-INTEGRATION.md):
  TEST A  OpenCode discovers skill ID 'bang-motion'      = see doc
  TEST B  skill tool loads actual SKILL.md body          = see doc
  TEST C  supporting files accessible at runtime         = see doc
  TEST D  activation on cinematic promo task             = see doc
  TEST E  exclusion on React login-form task             = see doc
  TEST F  collaboration with motion-anything / UI skills = see doc

A green STATIC result only means: files, config, paths and registry are in the
state required for OpenCode to discover and load the skill. It is NOT evidence
of discovery, loading or activation.
`);

process.exit(fail ? 1 : 0);
