/* ============================================================================
 * check-motion-spec-consistency.js
 *
 * MOTION-SPEC.md is "the law": it defines timing BANDS and a category -> motion
 * table. Each recipe.motion.yaml declares a concrete duration_ms. This checks
 * whether each manifest's duration actually falls inside the band the spec
 * assigns to its category, and reports every mismatch.
 *
 * Bands (MOTION-SPEC §2) and the category table (§7):
 *   instant     80-120
 *   fast       140-220
 *   base       220-320
 *   slow       320-500
 *   deliberate 500-800
 *   cinematic  800-2000
 *
 * Usage: node check-motion-spec-consistency.js
 * ========================================================================== */
"use strict";
const fs = require("fs");
const path = require("path");
const HOME = process.env.USERPROFILE || process.env.HOME;

const SPEC = `${HOME}/.config/opencode/MOTION-SPEC.md`;
const RECIPES = `${HOME}/.config/opencode/recipes`; // junction -> upstream recipes

const BANDS = [
  { name: "instant", min: 80, max: 120 },
  { name: "fast", min: 140, max: 220 },
  { name: "base", min: 220, max: 320 },
  { name: "slow", min: 320, max: 500 },
  { name: "deliberate", min: 500, max: 800 },
  { name: "cinematic", min: 800, max: 2000 },
];

/* category -> band(s) from MOTION-SPEC §7. "base-slow" means the union. */
const CATEGORY_BANDS = {
  entrance: ["base"],
  exit: ["fast"],
  "scroll-reveal": ["base"],
  "hover-press": ["fast"],
  "state-transition": ["fast"],
  "feedback-delight": ["deliberate"],
  emphasis: ["fast", "base"],
  "page-transition": ["slow"],
  "text-kinetic": ["base", "cinematic"],
  "video-transition": ["cinematic"],
  ambient: [],
  attention: [],
  loading: [],
};

function bandFor(ms) {
  for (const b of BANDS) if (ms >= b.min && ms <= b.max) return b.name;
  return null;
}
function bandRange(names) {
  const ranges = names.map((n) => BANDS.find((b) => b.name === n)).filter(Boolean);
  if (!ranges.length) return null;
  return { min: Math.min(...ranges.map((r) => r.min)), max: Math.max(...ranges.map((r) => r.max)), names };
}

if (!fs.existsSync(SPEC)) { console.log("MOTION-SPEC.md not found at " + SPEC); process.exit(2); }
if (!fs.existsSync(RECIPES)) { console.log("recipes/ not found at " + RECIPES); process.exit(2); }

const manifests = [];
(function walk(d) {
  let e; try { e = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
  for (const x of e) {
    const p = path.join(d, x.name);
    if (x.isDirectory()) walk(p);
    else if (x.name === "recipe.motion.yaml") manifests.push(p);
  }
})(RECIPES);

const results = { checked: 0, withDuration: 0, durationNotApplicable: 0, inBand: 0, mismatch: [], noCategoryRule: 0 };

for (const file of manifests) {
  const text = fs.readFileSync(file, "utf8");
  results.checked++;
  const cat = (text.match(/^category:\s*(.+)$/m) || [])[1]?.trim();
  const durM = text.match(/duration_ms:\s*(\d+)/);
  if (!durM) continue;
  results.withDuration++;
  const ms = +durM[1];
  // duration_ms: 0 means "no fixed duration" (file-driven sources such as
  // Lottie) - not a band violation.
  if (ms === 0) { results.durationNotApplicable++; continue; }
  const actual = bandFor(ms);
  const rules = CATEGORY_BANDS[cat];
  if (!rules || !rules.length) { results.noCategoryRule++; continue; }
  const allowed = bandRange(rules);
  if (ms >= allowed.min && ms <= allowed.max) { results.inBand++; continue; }
  results.mismatch.push({
    id: (text.match(/^id:\s*(.+)$/m) || [])[1]?.trim(),
    category: cat,
    duration_ms: ms,
    actualBand: actual,
    specAllows: allowed.names,
    specRange: `${allowed.min}-${allowed.max}`,
    file: file.replace(/.*\\recipes\\/, "recipes/").replace(/\\/g, "/"),
  });
}

console.log(`MOTION-SPEC: ${SPEC}`);
console.log(`recipe manifests scanned: ${results.checked}`);
console.log(`manifests declaring duration_ms: ${results.withDuration}`);
console.log(`  duration_ms: 0 (file-driven, no fixed duration - not a violation): ${results.durationNotApplicable}`);
console.log(`  in the band MOTION-SPEC assigns to their category: ${results.inBand}`);
console.log(`  OUTSIDE the band the spec assigns: ${results.mismatch.length}`);
console.log(`  category has no duration rule in 7 (skipped): ${results.noCategoryRule}`);
console.log("");
if (results.mismatch.length) {
  const byCat = {};
  for (const m of results.mismatch) {
    byCat[m.category] = byCat[m.category] || { count: 0, durations: new Set(), specAllows: m.specAllows, specRange: m.specRange };
    byCat[m.category].count++;
    byCat[m.category].durations.add(m.duration_ms);
  }
  console.log("=== mismatches by category ===");
  for (const [cat, v] of Object.entries(byCat).sort((a, b) => b[1].count - a[1].count)) {
    console.log(`  ${cat.padEnd(16)} ${String(v.count).padStart(3)} manifest(s)  durations=[${[...v.durations].sort((a, b) => a - b).join(", ")}]  spec allows ${v.specAllows.join("|")} (${v.specRange}ms)`);
  }
  console.log("\n=== first 12 examples ===");
  for (const m of results.mismatch.slice(0, 12)) {
    console.log(`  ${m.id.padEnd(22)} ${String(m.duration_ms).padStart(4)}ms  actual band=${(m.actualBand || "out-of-band").padEnd(11)} spec allows ${m.specAllows.join("|")} (${m.specRange}ms)  ${m.file}`);
  }
}
process.exit(0);
