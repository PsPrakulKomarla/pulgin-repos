/* ============================================================================
 * repair-motion-anything.js  (v2 — corrected layout)
 *
 * v1 put a junction to the upstream `recipes/` tree INSIDE the skill dir.
 * That was wrong: upstream's AGENTS.md states the router is the only skill
 * (`skills/motion-anything/SKILL.md`) and recipes are a LIBRARY that upstream
 * installs one at a time (`cli add <recipe>`). Nesting the tree inside the
 * skills dir made the agent's skill loader discover all 218 recipe SKILL.md
 * files as top-level skills — a context regression, the opposite of the fix.
 *
 * v2 mirrors the upstream package layout exactly:
 *
 *   <pkg-root>/MOTION-SPEC.md          <- the router reads this FIRST
 *   <pkg-root>/INTEGRATIONS.md         <- companion routing table
 *   <pkg-root>/recipes/                <- 218 manifests (library, NOT skills)
 *   <pkg-root>/skills/motion-anything/ <- the router skill + 2 sub-skills
 *   <pkg-root>/skills/gsap/            <- 8 GSAP skills (official, MIT)
 *   <pkg-root>/skills/web-clone/ ...   <- 3 companion skills
 *
 * <pkg-root> is the PARENT of the agent's skills dir, so `recipes/` and
 * `MOTION-SPEC.md` sit OUTSIDE the scanned skills tree and are not discovered
 * as skills — while the router's `../../MOTION-SPEC.md` reference resolves.
 *
 * Idempotent, reversible (junction removal = one rmdir).
 * Usage: node repair-motion-anything.js [--verify]
 * ========================================================================== */
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const HOME = process.env.USERPROFILE || process.env.HOME;
const SRC = "C:/Users/prakul/Desktop/pulgin repos/03-ui-ux/animation/motion-anything";

/* agent skills dir -> the package root that contains it */
const PKG_ROOTS = {
  opencode: `${HOME}/.config/opencode`,
  cursor: `${HOME}/.cursor`,
  codex: `${HOME}/.codex`,
  cline: `${HOME}/.cline`,
  antigravity: `${HOME}/.gemini/config`,
  shared: `${HOME}/.agents`,
};
const SKILLS_REL = {
  opencode: "skills",
  cursor: "skills",
  codex: "skills",
  cline: "skills",
  antigravity: "skills",
  shared: "skills",
};
const DOCS = ["MOTION-SPEC.md", "INTEGRATIONS.md"];
const COMPANION_SKILLS = ["gsap", "web-clone", "web-shader-extractor", "web-to-design-md"];
const VERIFY_ONLY = process.argv.includes("--verify");

function exists(p) { try { fs.statSync(p); return true; } catch { return false; } }
function isJunction(p) {
  try { return fs.lstatSync(p).isSymbolicLink(); } catch { return false; } }
function link(dir, target) {
  execFileSync("cmd", ["/c", "mklink", "/J", dir, target], { stdio: "pipe" });
}
function unlinkDir(p) { execFileSync("cmd", ["/c", "rmdir", p], { stdio: "pipe" }); }
function copyFile(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}
const actions = [];
function step(label, fn) {
  if (VERIFY_ONLY) return;
  try { fn(); actions.push(`+ ${label}`); }
  catch (e) { actions.push(`! ${label} -> ${String(e.message).slice(0, 110)}`); }
}

/* ---- 0. undo the v1 layout: remove the nested junctions ---- */
for (const [agent, root] of Object.entries(PKG_ROOTS)) {
  const skillDir = path.join(root, SKILLS_REL[agent], "motion-anything");
  for (const nested of ["recipes", "skills"]) {
    const p = path.join(skillDir, nested);
    if (!isJunction(p)) continue;
    step(`${agent}: remove v1 junction motion-anything/${nested}`, () => unlinkDir(p));
  }
}

for (const [agent, root] of Object.entries(PKG_ROOTS)) {
  const skillsDir = path.join(root, SKILLS_REL[agent]);
  const skillDir = path.join(skillsDir, "motion-anything");
  if (!exists(skillDir)) { console.log(`  ${agent.padEnd(12)} no motion-anything copy — skipped`); continue; }

  // 1. reference docs at the PACKAGE ROOT (resolves the router's ../../MOTION-SPEC.md)
  for (const d of DOCS) {
    const src = path.join(SRC, d);
    const dst = path.join(root, d);
    if (!exists(src)) continue;
    if (exists(dst)) continue;
    step(`${agent}: copy ${d} -> package root`, () => copyFile(src, dst));
  }
  // keep a copy inside the skill dir too (skill-root-relative reading works)
  for (const d of [...DOCS, "WEBGL.md"]) {
    const src = path.join(SRC, d);
    const dst = path.join(skillDir, d);
    if (!exists(src) || exists(dst)) continue;
    step(`${agent}: copy ${d} -> skill dir`, () => copyFile(src, dst));
  }

  // 2. recipes/ library at the PACKAGE ROOT — outside the scanned skills tree
  const recipes = path.join(root, "recipes");
  if (!exists(recipes)) {
    step(`${agent}: junction <pkg-root>/recipes -> upstream recipes`, () => link(recipes, path.join(SRC, "recipes")));
  }

  // 3. companion skills as real sibling skills (8 GSAP + 3 companions = 11)
  for (const c of COMPANION_SKILLS) {
    const dst = path.join(skillsDir, c);
    const src = path.join(SRC, "skills", c);
    if (!exists(src) || exists(dst)) continue;
    step(`${agent}: junction skills/${c} -> upstream`, () => link(dst, src));
  }
}

/* ---------------------------------------------------------------- verify */
console.log("\n=== verification ===");
let allOk = true;
for (const [agent, root] of Object.entries(PKG_ROOTS)) {
  const skillsDir = path.join(root, SKILLS_REL[agent]);
  const skillDir = path.join(skillsDir, "motion-anything");
  if (!exists(skillDir)) continue;

  const nestedJunctions = ["recipes", "skills"].filter((n) => isJunction(path.join(skillDir, n)));
  const checks = {
    "<pkg-root>/MOTION-SPEC.md": exists(path.join(root, "MOTION-SPEC.md")),
    "<pkg-root>/INTEGRATIONS.md": exists(path.join(root, "INTEGRATIONS.md")),
    "<pkg-root>/recipes/": exists(path.join(root, "recipes")),
    "skill MOTION-SPEC.md": exists(path.join(skillDir, "MOTION-SPEC.md")),
    "skill INTEGRATIONS.md": exists(path.join(skillDir, "INTEGRATIONS.md")),
    "skill decision/": exists(path.join(skillDir, "decision")),
    "skill motion-intent/": exists(path.join(skillDir, "motion-intent")),
    "companion gsap/": exists(path.join(skillsDir, "gsap")),
    "companion web-clone/": exists(path.join(skillsDir, "web-clone")),
    "no nested library junctions": nestedJunctions.length === 0,
  };
  const bad = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
  if (bad.length) allOk = false;
  console.log(`  ${agent.padEnd(12)} ${bad.length ? "MISSING: " + bad.join(", ") : "OK"}`);
}
console.log("\n=== actions ===");
if (VERIFY_ONLY) console.log("  (verify-only)");
else for (const a of actions) console.log("  " + a);
console.log(`\nRESULT: ${allOk ? "ALL AGENTS SATISFIED" : "STILL INCOMPLETE"}`);
process.exit(allOk ? 0 : 1);
