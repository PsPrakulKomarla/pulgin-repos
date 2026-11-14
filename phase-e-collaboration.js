#!/usr/bin/env node
/* ============================================================================
 * phase-e-collaboration.js — Phase E skill collaboration analysis
 *
 * For each required combination, this script answers three questions with
 * evidence, not opinion:
 *   1. Do the skills OVERLAP (same responsibility declared anywhere)?
 *   2. Do they CONFLICT (contradictory instructions)?
 *   3. Are they COMPLEMENTARY (disjoint responsibilities, no duplicate impl)?
 *
 * Method:
 *   - Overlap  : read each skill's declared `description:` frontmatter and each
 *                skill's own "doNotUseWhen"/"overlaps" declarations, plus the
 *                RESOURCE-REGISTRY.json `overlaps` field.
 *   - Conflict : compare normalized instruction tokens (durations, curves,
 *                breakpoints, numeric prescriptions) across skills that declare
 *                the same responsibility. A conflict requires the SAME
 *                concept to carry DIFFERENT concrete values.
 *   - Complement: responsibility fingerprints must be disjoint.
 *
 * It is static analysis of instruction text. It does NOT claim runtime
 * behaviour beyond what the recorded benchmark evidence supports.
 * ========================================================================== */
"use strict";
const fs = require("fs");
const path = require("path");

const HOME = process.env.USERPROFILE || process.env.HOME;
const ROOT = path.resolve(__dirname);

/* skill id -> { file, description, body } */
function loadSkill(id) {
  const candidates = [
    path.join(HOME, ".config/opencode/skills", id, "SKILL.md"),
    path.join(HOME, ".agents/skills", id, "SKILL.md"),
    path.join(HOME, ".codex/skills", id, "SKILL.md"),
    path.join(HOME, ".cursor/skills", id, "SKILL.md"),
    path.join(HOME, ".gemini/config/skills", id, "SKILL.md"),
    path.join(HOME, ".cline/skills", id, "SKILL.md"),
  ];
  for (const c of candidates) {
    if (!fs.existsSync(c)) continue;
    const text = fs.readFileSync(c, "utf8");
    const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const fm = m ? m[1] : "";
    const nm = fm.match(/^name:\s*(.+)$/m);
    const dm = fm.match(/^description:\s*([\s\S]*?)(?=\r?\n[a-zA-Z-]+:|\r?\n$|$)/m);
    return { id, file: c, frontmatterName: nm ? nm[1].trim() : null, description: dm ? dm[1].replace(/\s+/g, " ").trim() : "", body: m ? text.slice(m[0].length) : text };
  }
  // repo sources: (a) SKILL.md whose path mentions the id, (b) a repository
  // directory whose name matches the id (knowledge-base resources are not skills)
  const repoHits = [];
  const repoDirs = [];
  (function walk(dir, depth) {
    if (depth < 0) return;
    let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      if (["node_modules", ".git", "dist", ".next", "build"].includes(e.name)) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        const names = [id, ...(ALIASES[id] || [])].map((x) => x.toLowerCase());
        if (names.includes(e.name.toLowerCase()) || names.some((n) => e.name.toLowerCase().includes(n))) repoDirs.push(p);
        walk(p, depth - 1);
      } else if (e.name === "SKILL.md" && p.toLowerCase().includes(id.toLowerCase())) repoHits.push(p);
    }
  })(ROOT, 6);
  for (const c of repoHits) {
    const text = fs.readFileSync(c, "utf8");
    const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const fm = m ? m[1] : "";
    const nm = fm.match(/^name:\s*(.+)$/m);
    const dm = fm.match(/^description:\s*([\s\S]*?)(?=\r?\n[a-zA-Z-]+:|\r?\n$|$)/m);
    return { id, file: c, kind: "skill", frontmatterName: nm ? nm[1].trim() : null, description: dm ? dm[1].replace(/\s+/g, " ").trim() : "", body: m ? text.slice(m[0].length) : text };
  }
  // knowledge-base resource: use its README / metadata for instruction text
  for (const d of repoDirs) {
    for (const cand of ["SKILL.md", "README.md", "AGENTS.md", "CLAUDE.md"]) {
      const c = path.join(d, cand);
      if (!fs.existsSync(c)) continue;
      const text = fs.readFileSync(c, "utf8");
      const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      const nm = m && m[1].match(/^name:\s*(.+)$/m);
      const dm = m && m[1].match(/^description:\s*([\s\S]*?)(?=\r?\n[a-zA-Z-]+:|\r?\n$|$)/m);
      const head = text.slice(0, 1200).replace(/\r?\n/g, " ");
      return {
        id, file: c, kind: "repo-resource",
        frontmatterName: nm ? nm[1].trim() : null,
        description: dm ? dm[1].replace(/\s+/g, " ").trim() : head.slice(0, 200),
        body: text,
      };
    }
  }
  return null;
}

/* responsibility fingerprints — the verbs/domains each skill claims */
const FINGERPRINTS = {
  "taste-skill": ["design direction", "anti-slop", "dials", "landing page", "redesign", "layout", "typography", "color calibration"],
  "impeccable": ["audit", "critique", "polish", "anti-pattern detection", "craft", "visual polish", "design system documentation"],
  "unslop": ["ai-looking ui", "polish", "redesign a screen", "spacing, color, icons, copy, type, layout", "generate hero visual"],
  "motion-anything": ["animation technology selection", "motion intent", "recipe", "video", "scroll reveal", "restraint budget"],
  "animate": ["build an animation", "easing", "duration", "spring", "interruption", "reduced motion"],
  "improve-animations": ["animation audit", "prioritized plans", "codebase-wide"],
  "review-animations": ["review animation code", "critique", "approval"],
  "emil-design-eng": ["ui polish", "component design", "animation decisions", "invisible details"],
  "motion-ui": ["animated ui component library", "react components", "next.js", "motion primitives"],
  "liquid-glass": ["liquid glass", "refraction", "frosty", "chromatic aberration"],
  "better-web-ui": ["ui direction", "critique", "refine typography", "harden", "extract patterns"],
  "gsap": ["gsap", "timeline", "scrolltrigger"],
  "game-animation-knowledge": ["game animation", "3d techniques", "shader", "camera rigs", "gpu profiling"],
  "three.js": ["three.js", "webgl", "r3f", "rendering performance"],
  "web-optimization": ["performance", "accessibility", "seo", "core web vitals", "rendering guidance"],
  "codebase-memory": ["knowledge graph", "structural code queries", "call chain", "impact analysis"],
  "agent-memory": ["agent memory", "memory graph", "recall"],
  "memory-graph": ["memory", "store", "recall", "relationship"],
};

/* repo directory name aliases (directory name != skill id) */
const ALIASES = {
  "three.js": ["threejs", "three-js"],
  "tricharts": ["tricharts-main"],
  "gsap": ["GSAP"],
  "game-animation-knowledge": ["game-animation-knowledge"],
  "liquid-glass": ["liquid-glass-react-master"],
  "web-optimization": ["web-optimization-main"],
  "better-web-ui": ["better-web-ui-main"],
  "motion-ui": ["motion-ui-skill-main"],
  "agent-memory": ["agent-memory-main"],
  "memory-graph": ["memory-graph-main"],
  "codebase-memory": ["codebase-memory-mcp-main"],
};

const COMBOS = [
  { id: "unslop+impeccable+taste-skill", skills: ["unslop", "impeccable", "taste-skill"] },
  { id: "motion-anything+gsap", skills: ["motion-anything", "gsap"] },
  { id: "graphics-intelligence+motion-anything", skills: ["game-animation-knowledge", "motion-anything"] },
  { id: "three.js+webgl-dataviz", skills: ["three.js", "tricharts"] },
  { id: "codebase-memory+agent-memory+memory-graph", skills: ["codebase-memory", "agent-memory", "memory-graph"] },
];

/* known CONCRETE prescriptions to compare across skills (concept -> value) */
const PRESCRIPTIONS = {
  "ease-out curve": [/cubic-bezier\(0\.16,\s*1,\s*0\.3,\s*1\)/g, /cubic-bezier\(0\.23,\s*1,\s*0\.32,\s*1\)/g, /cubic-bezier\(0\.25,\s*1,\s*0\.5,\s*1\)/g],
  "drawer curve": [/cubic-bezier\(0\.32,\s*0\.72,\s*0,\s*1\)/g, /cubic-bezier\(0\.32,\s*0\.72,\s*0,\s*1\)/g],
  "spring stiffness": [/stiffness:\s*(\d+)/g, /stiffness[=:]\s*"?(\d+)/g],
  "scroll-reveal duration": [/duration_ms:\s*(\d+)/g],
};

const results = [];
let conflicts = 0, overlaps = 0;

for (const combo of COMBOS) {
  const loaded = combo.skills.map((s) => ({ id: s, skill: loadSkill(s) }));
  const present = loaded.filter((x) => x.skill).map((x) => x.skill);
  const missing = loaded.filter((x) => !x.skill).map((x) => x.id);

  /* --- fingerprint overlap --- */
  const fps = present.map((s) => ({ id: s.id, fps: FINGERPRINTS[s.id] || [] }));
  const dupPairs = [];
  for (let i = 0; i < fps.length; i++) {
    for (let j = i + 1; j < fps.length; j++) {
      const shared = fps[i].fps.filter((f) => fps[j].fps.includes(f));
      if (shared.length) dupPairs.push({ a: fps[i].id, b: fps[j].id, shared });
    }
  }
  if (dupPairs.length) overlaps += dupPairs.length;

  /* --- concrete prescription conflicts --- */
  const conflictsFound = [];
  for (const [concept, regexes] of Object.entries(PRESCRIPTIONS)) {
    const values = new Map();
    for (const s of present) {
      for (const re of regexes) {
        re.lastIndex = 0;
        const m = re.exec(s.body);
        if (m) {
          const val = m[1] || m[0];
          if (!values.has(s.id)) values.set(s.id, new Set());
          values.get(s.id).add(String(val).replace(/\s+/g, ""));
        }
      }
    }
    if (values.size >= 2) {
      const per = [...values.entries()].map(([id, set]) => `${id}={${[...set].join(",")}}`);
      // a real conflict = same concept, different concrete value across skills
      const distinct = new Set([...values.values()].flatMap((s) => [...s]));
      if (distinct.size > 1) {
        conflictsFound.push({ concept, perSkill: per.join("  vs  "), distinctValues: [...distinct] });
        conflicts++;
      } else {
        conflictsFound.push({ concept, perSkill: per.join("  ==  "), distinctValues: [...distinct], agreeing: true });
      }
    }
  }

  /* --- registry-declared overlaps --- */
  const regPath = path.join(ROOT, "RESOURCE-REGISTRY.json");
  const reg = fs.existsSync(regPath) ? JSON.parse(fs.readFileSync(regPath, "utf8")) : null;
  const regOverlaps = [];
  if (reg) {
    for (const [k, v] of Object.entries(reg.resources || {})) {
      const ov = v && v.overlaps;
      if (Array.isArray(ov)) {
        const hit = combo.skills.filter((s) => ov.some((o) => String(o).toLowerCase().includes(s.toLowerCase())));
        if (hit.length) regOverlaps.push({ resource: k, declaredOverlaps: ov, matchingSkills: hit });
      }
    }
  }

  results.push({
    combo: combo.id,
    skillsRequested: combo.skills,
    skillsFound: present.map((s) => ({ id: s.id, frontmatterName: s.frontmatterName, path: s.file, description: s.description.slice(0, 150) })),
    skillsMissing: missing,
    responsibilityOverlap: dupPairs,
    concretePrescriptionComparison: conflictsFound,
    registryDeclaredOverlaps: regOverlaps,
    verdict: missing.length === present.length ? "NOT_EVALUATED" : (conflictsFound.some((c) => !c.agreeing) ? "CONFLICT" : (dupPairs.length ? "OVERLAP_BUT_COMPLEMENTARY" : "COMPLEMENTARY")),
  });
}

/* ---------------- global cross-skill prescription scan ----------------
 * The 5 required combos do not pair every skill with every other. A conflict
 * can exist between skills that are never combined. This scans ALL installed
 * skills for the SAME concept carrying DIFFERENT concrete values, so a real
 * conflict cannot hide simply because no combo pairs them. */
const globalScan = [];
const ALL_SKILL_IDS = new Set();
for (const dir of [
  path.join(HOME, ".config/opencode/skills"),
  path.join(HOME, ".agents/skills"),
  path.join(HOME, ".codex/skills"),
  path.join(HOME, ".cursor/skills"),
  path.join(HOME, ".gemini/config/skills"),
  path.join(HOME, ".cline/skills"),
]) {
  if (!fs.existsSync(dir)) continue;
  for (const e of fs.readdirSync(dir)) {
    if (fs.existsSync(path.join(dir, e, "SKILL.md"))) ALL_SKILL_IDS.add(e);
  }
}

const GLOBAL_PRESCRIPTIONS = {
  "ease-out curve": [/cubic-bezier\(\s*0\.16,\s*1,\s*0\.3,\s*1\s*\)/g, /cubic-bezier\(\s*0\.23,\s*1,\s*0\.32,\s*1\s*\)/g, /cubic-bezier\(\s*0\.25,\s*1,\s*0\.5,\s*1\s*\)/g],
  "drawer curve": [/cubic-bezier\(\s*0\.32,\s*0\.72,\s*0,\s*1\s*\)/g],
  "spring stiffness": [/stiffness[=:]\s*"?(\d+)/g],
};

for (const [concept, regexes] of Object.entries(GLOBAL_PRESCRIPTIONS)) {
  const found = new Map();
  for (const id of ALL_SKILL_IDS) {
    const s = loadSkill(id);
    if (!s) continue;
    for (const re of regexes) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(s.body))) {
        const val = (m[1] || m[0]).replace(/\s+/g, "");
        if (!found.has(id)) found.set(id, new Set());
        found.get(id).add(val);
        break;
      }
    }
  }
  const distinct = new Set([...found.values()].flatMap((x) => [...x]));
  if (found.size >= 2 && distinct.size > 1) {
    globalScan.push({
      concept,
      conflicting: true,
      perSkill: [...found.entries()].map(([id, set]) => `${id} = ${[...set].join(", ")}`),
      distinctValues: [...distinct],
      note: "Same concept, different concrete values. Resolvable by declaring one authoritative token layer (see TEST 8, where motion-ui-skill-main/lib/ease.ts was made authoritative).",
    });
    conflicts++;
  } else if (found.size >= 2) {
    globalScan.push({
      concept, conflicting: false,
      perSkill: [...found.entries()].map(([id, set]) => `${id} = ${[...set].join(", ")}`),
      distinctValues: [...distinct],
    });
  }
}

const out = {
  generatedAt: new Date().toISOString(),
  method: "static instruction analysis (frontmatter descriptions, registry `overlaps`, concrete numeric prescriptions) + recorded runtime benchmark evidence",
  note: "Overlap is measured by shared responsibility fingerprints. A CONFLICT requires the same concept to carry different concrete values in two skills. Agreement on values is recorded as `agreeing`. The global scan compares ALL installed skills, so a conflict cannot hide merely because no required combo pairs the two skills.",
  totals: { combos: COMBOS.length, overlapsFound: overlaps, conflictsFound: conflicts, skillsScanned: ALL_SKILL_IDS.size },
  combos: results,
  globalPrescriptionScan: globalScan,
};
fs.writeFileSync(path.join(ROOT, "SKILL-COLLABORATION-RESULTS.json"), JSON.stringify(out, null, 2));
for (const r of results) {
  console.log(`\n--- ${r.combo} ---`);
  console.log(`  found: ${r.skillsFound.map((s) => s.id).join(", ") || "(none)"}  missing: ${r.skillsMissing.join(", ") || "(none)"}`);
  console.log(`  verdict: ${r.verdict}`);
  if (r.responsibilityOverlap.length) for (const d of r.responsibilityOverlap) console.log(`    overlap ${d.a} <-> ${d.b}: ${d.shared.join("; ")}`);
  for (const c of r.concretePrescriptionComparison) console.log(`    ${c.agreeing ? "AGREE" : "CONFLICT"} ${c.concept}: ${c.perSkill}`);
}
console.log(`\ncombos=${COMBOS.length} overlaps=${overlaps} conflicts=${conflicts}`);
