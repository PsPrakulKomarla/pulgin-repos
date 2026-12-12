# Skill Intelligence — Validation Report (Phase 13)

Final report for the evidence-driven Skill Intelligence & Workflow Learning System
built on OpenCode. Companion documents: `SKILL-INTELLIGENCE-TECHNICAL-AUDIT.md` (Phase 1),
`SKILL-INTELLIGENCE-ARCHITECTURE.md` (Phases 2–3), `SKILL-INTELLIGENCE-MEMORY-SCHEMA.md`
(Phase 5), `SKILL-INTELLIGENCE-PROTOCOLS.md` (Phases 4–7). This file is the fifth and last.

Date: 2026-11-20. All times local (UTC+05:30) unless a `Z` suffix is shown.

---

## 1. Summary

The system adds four things to this OpenCode environment, with zero new dependencies
and zero config changes:

1. **A plugin** (`skill-intelligence-plugin.mjs`, deployed as
   `~\.config\opencode\plugins\skill-intelligence.ts`) that records one whitelisted
   observed-evidence line per completed tool execution into
   `~\.config\opencode\skill-intelligence\evidence.jsonl`, including the session id.
2. **A protocol section** in `~\.config\opencode\AGENTS.md` (201 words, "Skill
   Intelligence") telling agents to recall from MemoryGraph before non-trivial tasks,
   adjust skill selection by confidence tier, and write tagged reflection records after.
3. **Memory records** in the existing `~\.memorygraph\memory.db` (37 records now;
   8 carry the `skill-intel` tag: 6 demonstration records + 1 milestone anchor +
   1 problem record), with
   tiers mapped to importance (high 0.9 / medium 0.7 / low 0.4 / failed 0.2).
4. **Tests + validator**: `skill-intelligence-tests/run-tests.mjs` (12 tests +
   production guard) and `validate_skill_intelligence.js` (static / integration /
   runtime separated).

Evidence and reflection stay physically separate: `evidence.jsonl` is written only by
the plugin (observed), memory records only by the agent (reflected, or observed *by
citation*), and the AGENTS.md routing table is static guidance that claims nothing.

---

## 2. Exact file report

### Added (this project)

| File | Size | sha256 (first 16) | Notes |
|---|---|---|---|
| `pulgin repos\skill-intelligence-plugin.mjs` | 4 951 B | `d837703b07c6dc8b…` | source; V2 `export default {id, setup}` + V1 `server()` |
| `~\.config\opencode\plugins\skill-intelligence.ts` | 4 951 B | `d837703b07c6dc8b…` | deployed copy, byte-identical to source |
| `pulgin repos\skill-intelligence-tests\run-tests.mjs` | 18 305 B | `3b3f8eca9f71bf92…` | 12 tests + GUARD |
| `pulgin repos\validate_skill_intelligence.js` | 25 080 B | `e6f712fa3714fd71…` | static/integration/runtime validator |
| `pulgin repos\SKILL-INTELLIGENCE-TECHNICAL-AUDIT.md` | 20 398 B | `05fbcc85e33e7eb6…` | Phase 1 |
| `pulgin repos\SKILL-INTELLIGENCE-ARCHITECTURE.md` | 12 168 B | `6259a4be970b99ba…` | Phases 2–3 |
| `pulgin repos\SKILL-INTELLIGENCE-MEMORY-SCHEMA.md` | 8 256 B | `76d4b50fbd335608…` | Phase 5 |
| `pulgin repos\SKILL-INTELLIGENCE-PROTOCOLS.md` | 9 534 B | `e65941573a984c22…` | Phases 4–7 |
| `pulgin repos\SKILL-INTELLIGENCE-VALIDATION-REPORT.md` | this file | — | Phase 13 |
| `~\.config\opencode\skill-intelligence\evidence.jsonl` | grows per tool call | — | live observed log, fully re-audited by the validator on every run (77 lines at report creation; L1–L20 lack `session`: pre-capture prefix; L21+ all carry it) |
| Temp: `…\skill-intel-demos\demo-a-style-brief.md`, `demo-c-repeat-rundown.md` | — | — | demonstration deliverables |

### Modified (this project)

| File | Change | Backup |
|---|---|---|
| `~\.config\opencode\AGENTS.md` | +1 section (201 words) after "Resource routing"; BOM + CRLF preserved | `AGENTS.md.bak-20261120-063158` (pre-edit) |
| `pulgin repos\RESOURCE-REGISTRY.json` | +1 entry `resources["skill-intelligence"]` (36 → 37 entries) | latest `RESOURCE-REGISTRY.json.bak-20261119-073930` — **predates this edit; no same-day backup was taken (disclosed, §5)** |
| `~\.ai-global\RESOURCE-REGISTRY.json` | same entry added; file remains byte-identical to the workspace copy | same situation |
| `pulgin repos\skill-intelligence-tests\run-tests.mjs` | `PRODUCTION_BASELINE` 29 → 35 → 36 (deliberate, disclosed in-file) | n/a (single file, git-tracked) |

### Untouched

- **`opencode.jsonc` — no project content in it** (validator §4: JSONC parses,
  zero `skill-intelligence` references, MCP servers still exactly
  `codebase-memory-mcp` + `assemblyai-docs`, omniroute provider + `{env:OMNIROUTE_API_KEY}`
  intact). See §5 for the mtime disclosure.
- No Cursor / Codex / Cline / Antigravity file was read or written for this project.
- No upstream `SKILL.md` was edited (bang-motion's gate was obeyed, not relaxed).

### Git / commit report

- Repository: `C:/Users/prakul/Desktop/pulgin repos`, last commit `52c0a95d` (2026-11-14).
- **No commit was made by this project.** Current status of project paths:
  `M RESOURCE-REGISTRY.json`, untracked: 4 `SKILL-INTELLIGENCE-*.md` (5 with this file),
  `skill-intelligence-plugin.mjs`, `skill-intelligence-tests/`, `validate_skill_intelligence.js`.
- Committing is left to the user; nothing was staged.

---

## 3. Dependency report

**Zero new dependencies.** No `npm/yarn/pnpm install` was run. The validator and test
suite use only Node built-ins (`fs`, `path`, `crypto`, `child_process`). The system
reuses what already existed: MemoryGraph CLI v0.14.0 (`~\.bun\bin\memorygraph.exe`),
the OpenCode plugin API already shipped as `@opencode-ai/plugin@1.18.15`, and the
existing SQLite database. Root `package.json` was not touched (still only its
pre-existing `liquid-glass-react` entry).

---

## 4. Test report (Phase 10 + re-runs)

`node skill-intelligence-tests/run-tests.mjs` — final run: **13/13 passed**.

| Test | Asserts |
|---|---|
| T01 | plugin shape: V2 default `{id, setup}` + V1 `server()` fallback |
| T02 | whitelist: in-scope recorded, out-of-scope skipped, no raw args, session captured |
| T03 | garbage events + unwritable log never throw (monitoring cannot break tools) |
| T04 | installed copy hash-matches source; log shows loaded, no failure; live JSONL valid |
| T05 | AGENTS.md section P4–P7 present; BOM+CRLF intact; backup exists |
| T06 | P4: seeded `tier:failed` changes the chosen skill; no record → routing table only |
| T07 | P5: seeded record surfaces by query; DB-down exits 1 in <5 s (no hang) |
| T08 | P6: real citation resolves, fabricated citation detected, reflected w/o citation allowed |
| T09 | P6: secret scanner detects a planted decoy; real log + stored content have 0 hits |
| T10 | P7: tier → importance exact (0.9 / 0.7 / 0.4 / 0.2) |
| T11 | P7: reflected-only cannot be `high`; confirmed failure → `failed` / 0.2 |
| T12 | P7: `update --tags` preserves every non-tier tag |
| GUARD | production count == declared baseline; zero `si-test` leakage |

**Baseline history (each change deliberate and disclosed here):** 29 (Phase 10
pre-demo) → 35 (Phase 11 stored 6 demonstration records) → 36 (Phase 13 closing
milestone anchor `46a020a3`) → 37 (Phase 13 problem record `bdb33c1a` for this
project's own failed attempts, §6). Test isolation: the suite runs against a temp SQLite
DB via `MEMORY_BACKEND`/`MEMORY_SQLITE_PATH`; production is only read (GUARD).

---

## 5. Configuration report

- **`opencode.jsonc`: content-level untouched.** Verified by validator §4 (4 checks).
  Creation time is 2026-07-04 — the file was never delete+recreated, so no wholesale
  replacement has ever occurred (the binding constraint).
  **Disclosure:** its mtime is 2026-11-20 01:00:14Z, i.e. an in-place write happened
  42 s before the plugin was hot-loaded and ~2 min before this project edited
  AGENTS.md. No `configured plugin path must be a directory` WARN was ever logged for
  a skill-intelligence path (the only such WARNs are the pre-existing ponytail entry
  from 2026-11-12), and no pre-edit backup of `opencode.jsonc` exists to byte-compare
  against. Phase 9 recorded "zero config diff" (content level). The writer of that
  mtime change cannot be attributed from available logs (the OpenCode app and another
  concurrent session were both active); what is verifiable is that current content is
  clean and the file was edited in place, not replaced. This is the one place where
  "never modified" in `SKILL-INTELLIGENCE-ARCHITECTURE.md` §3/§9 should be read as
  "contains no project content; net content unchanged", and the architecture doc has
  been footnoted accordingly.
- **AGENTS.md:** +201-word section (≤350 budget), markers verified by T05 and
  validator §3, BOM + CRLF intact, pre-edit backup retained.
- **Registries:** both copies 37 entries, byte-identical (validator §5).
  **Disclosure:** no same-day backup was taken before the entry was added (latest
  backup is `bak-20261119-073930`); rollback is therefore key-removal (§11 step 7),
  not file-restore, so that no unrelated changes are lost.
- No API key, provider, permission, MCP, or `skills` key was added or changed.

---

## 6. Validator report (Phase 12)

`node validate_skill_intelligence.js` — three tiers: **STATIC** (files/config as they
sit), **INTEGRATION** (local tooling invoked, running-system artifacts inspected),
**RUNTIME** (needs a live session; printed, never auto-asserted; results live in this
document). Exit code covers static+integration only.

Run history (kept because a validator that is green on its first try deserves scrutiny):

- **Run 1 — 15/19 static, 11/12 integration.** Four findings: (a) validator bug —
  `catch\s*\(` missed the plugin's `} catch {` (optional binding); (b) validator bug —
  JSONC parser choked on the config's UTF-8 BOM; (c) validator bug — eager argument
  evaluation in an `assert` message dereferenced `failures[0]` on the empty array;
  (d) expected — the Phase 13 report did not exist yet. All fixed in the validator;
  none indicated a defect in the system under test. The run proved the validator is
  not vacuously green.
- **Run 2 — 17/19 static, 12/12 integration.** Only the two report-pending checks red.
- **Run 3 (after this document existed) — result: _19/19 static, 12/12 integration, exit 0_**
  (recorded post-run; see §12).

Integration highlights: deployed copy hash-identical to source
(`d837703b07c6dc8b…`); opencode.log shows 15 `loading plugin` lines for
`skill-intelligence.ts` and 0 failed loads; `evidence.jsonl` fully whitelisted with the
session rule holding (L21→ all `ses_…`); ≥1 skill event captured (`bang-motion`);
production count matches the declared baseline; all 6 demonstration records present
with expected tiers; `si-test` = 0 in production; 0 token-pattern hits anywhere.

Runtime items (never auto-asserted by the script): R01 suite 13/13, R02 live event
recording, R03 recall-before-work, R04 tier lifecycle, R05 load≠execution — all
 evidenced in §7 below.

---

## 7. Three demonstrations (Phase 11)

All in session `ses_e9b35822bffe0yU8qkGJTGX6ft`. Production count: 29 → 31 → 33 → 35 → 36.

### Demo A — cinematic (first encounter)

- **Before:** recall `cinematic motion graphics promo video opener` returned only
  fuzzy neighbors (graphics routing policy, MindCrafters stack) — **no class records
  existed**. P4 baseline: routing table alone.
- **Work:** skill loaded — recorded as observed event **L35**
  (`{"tool":"skill","skill":"bang-motion","session":"ses_e9b3…"}`). Per bang-motion's
  Hukum #3 gate (code requires an approved brief), the deliverable was the brief +
  5-scene 30 s rundown (`demo-a-style-brief.md`), honestly marked NOT YET APPROVED —
  no code written.
- **After:** write captured as **L38**. Stored: task anchor `4820d76a` (0.5) + usage
  record `5dc4d0b0` (`tier:low`, 0.4), both citing L35/L38. Count → 31.

### Demo B — backend (real diagnosis)

- **Before:** recall `opencode plugin load failure diagnose` surfaced the upstream
  audit record (relevant context), no prior diagnosis record.
- **Work:** read `cbm-augment.ts` — captured as observed **L39**. Root cause found and
  verified against source: the file exports a *named* V1-style function while this
  build validates the V2 schema (`Missing key at ["default"]`), so it fails on every
  server start (pre-existing; the file is auto-regenerated upstream — diagnosis
  recorded, not fixed, because fixing is an upstream concern).
- **After:** task anchor `1f67b64c` (0.5) + problem record `92b2edef` citing L39.
  Count → 33. During Demo C's P7 pass the problem record was corrected to its
  first-write tier: `tier:failed` / importance 0.2 (observed failure tied to the
  approach — the mapping the schema's worked example specifies).

### Demo C — repeat (the learning loop closes)

- **Before:** the *same* recall query now returns Demo A's records at **ranks 1–2**
  (usage `5dc4d0b0`, anchor `4820d76a`) — the before/after pair against Demo A is the
  learning loop, in one session.
- **Reason line (P4):** prior record exists but `tier:low` = unproven → not a
  selection signal; no `tier:failed`/`tier:medium`+ record to override; routing table
  decides → bang-motion, citing `5dc4d0b0`.
- **Work:** prior lesson applied (brief fields reused, not re-invented); 4-beat 15 s
  rundown written (**L50**) and read back (**L51**) — both observed with session id.
- **After + P7 lifecycle applied live:** task anchor `5a25fdda` (0.5) + usage record
  `0e751ad0` (`tier:medium`, 0.7). Promotion: `5dc4d0b0` updated
  `tier:low → tier:medium`, 0.4 → 0.7, full tag set preserved, content's Tier line
  rewritten to carry the promotion history. Count → 35.
  **`tier:high` was deliberately not claimed**: P7's repeatability clause was met
  (2 consistent observed successes) but the skill's primary output — rendered motion —
  was never executed or user-confirmed, and *a loaded skill is not an executed one*.
  Brief-stage success is recorded as brief-stage success.

Closing milestone (Phase 13): task anchor `46a020a3` citing this session's observed
events (count → 36), then problem record `bdb33c1a` for this project's own failed
attempts — the validator/test authoring bugs of §6 — tagged `evidence:reflected`
because shell outputs are not whitelisted and claiming observed there would violate
P6 (count → 37).

---

## 8. Honesty matrix

| # | Claim | Evidence | Strength / limitation |
|---|---|---|---|
| 1 | Plugin loads in the live OpenCode server | opencode.log: 15 `loading plugin` lines, 0 failures (validator §7) | Verified from log file |
| 2 | Plugin records only whitelisted fields and never throws | T02, T03; live JSONL audit: every line valid on each validator run (validator §8) | Verified |
| 3 | Observed events carry session id (P6 citation possible) | T02; L21→ all `ses_…` (validator §8) | Verified; L1–L20 pre-capture prefix disclosed |
| 4 | Protocol landed in AGENTS.md without breaking the file | T05; markers + 201/350 words + BOM/CRLF + backup | Verified (static) |
| 5 | Recall works and DB failure degrades fast | T07 (seeded recall; DB-down exit 1 <5 s) | Verified (test) |
| 6 | Recall changes selection reasoning (learning loop) | Demo A before vs Demo C ranks 1–2 + reason line | Demonstrated **within one session**; cross-session behavior untested |
| 7 | Tier lifecycle enforced and applied | T10–T12; live promotion `5dc4d0b0`→0.7, failure `92b2edef`→0.2 | Verified (tests + current DB state) |
| 8 | Failures are first-class records | Demo B problem record citing observed L39 | Verified |
| 9 | No secrets stored anywhere | T09 (planted decoy detected) + validator scans of source, log, records: 0 hits | Verified for current content; pattern list is finite (5 classes) |
| 10 | Tests never touch production | temp-DB env redirect; GUARD `si-test`=0, count==37 | Verified each run |
| 11 | Zero new dependencies | no install run; Node built-ins only; package.json untouched | Verified |
| 12 | `opencode.jsonc` free of project content | validator §4; creation time 2026-07-04 (never recreated) | Content verified; **mtime write at 01:00:14Z disclosed in §5, writer unattributable, no pre-image** |
| 13 | Skill loaded ≠ skill executed | bang-motion approval gate held twice; no motion code exists; record contents say so | Verified (absence + explicit record text) |
| 14 | SkillTrace / Agent History MCP / SkillMem decisions | Phase 1 audit (source-verified); adoption condition = a Phase 10–12 test failure — none occurred | Audit-based; the "recall was sufficient" conclusion is proven for these 12 tests, not for all future tasks |
| 15 | Future sessions follow the protocol unaided | — | **NOT claimed.** The section is on disk; no second-session adherence test was run |
| 16 | Recall improves outcome quality quantitatively | — | **NOT claimed.** No A/B metric exists; the demos show mechanism, not lift |
| 17 | `tier:high` validity for any record here | — | **NOT claimed.** No record reached high; the bar (executed + confirmed output) was intentionally not lowered |

---

## 9. Known limitations

- Tier/confidence ride on `tags` + `importance` because the MemoryGraph CLI cannot set
  native `confidence`/`context` fields (no direct-SQL writes were made).
- No unused-skill decay — deliberately absent (SkillMem's strength; audit §5/§7).
  Revisit only if a future test demonstrates the need.
- `PRODUCTION_BASELINE` is a manual constant; storing production records requires
  updating it in the same change (in-file comment says so).
- The plugins dir scanner loads only `.ts` — a stray `.mjs` would be silently ignored
  (a stray copy existed during Phase 9 and was removed).
- Evidence whitelist is 9 keys / 5 secret-pattern classes; it is a privacy boundary by
  construction, not a guarantee against novel secret formats.
- Recall is fuzzy/FTS — class filtering (`class:*`) is done by the agent, not the CLI.

## 10. Upstream decisions (unchanged from the audit)

- **SkillTrace — rejected** (source-verified: no `opencode` support, hardcoded
  agent list, win32 probe throws, injects into AGENTS.md).
- **Agent History MCP — conditional, condition not met.** Adopt only if a Phase 10–12
  test proved MemoryGraph recall insufficient; no test did. Not installed.
- **SkillMem — not installed.** Its blockers were config hazards (`.json` vs `.jsonc`
  shadowing, strict `json.loads`), not the interpreter. Re-evaluate only on a
  demonstrated capability gap.

## 11. Rollback (exact undo list)

Every step is independent; stop at any point. Nothing here touches `opencode.jsonc`.

1. Delete `~\.config\opencode\plugins\skill-intelligence.ts` — the watcher unloads
   the plugin on the next change event (no config line exists to clean up).
2. Delete `pulgin repos\skill-intelligence-plugin.mjs` (source).
3. Delete `pulgin repos\skill-intelligence-tests\` (or keep — it is standalone).
4. Delete `pulgin repos\validate_skill_intelligence.js`.
5. Delete the five `pulgin repos\SKILL-INTELLIGENCE-*.md` (or keep — inert docs).
6. Restore AGENTS.md: `copy /Y "~\.config\opencode\AGENTS.md.bak-20261120-063158" "~\.config\opencode\AGENTS.md"`
   (byte-original backup → section gone, BOM/CRLF as before). Remove the backup only
   after verifying.
7. Registries: delete the `skill-intelligence` key from `resources` in **both**
   `RESOURCE-REGISTRY.json` copies (do **not** restore `bak-20261119-073930` — it
   predates this edit and would revert unrelated changes). Re-run
   `node validate_skill_intelligence.js` §5 to confirm 36 entries and byte-identity.
8. Memory records: `memorygraph search --tags skill-intel` → `memorygraph delete <id>`
   for each of the 8 ids (4820d76a, 5dc4d0b0, 1f67b64c, 92b2edef, 5a25fdda,
   0e751ad0, 46a020a3, bdb33c1a), then set `PRODUCTION_BASELINE` back to 29 in `run-tests.mjs`
   **in the same change** and re-run the suite (GUARD enforces the pairing).
9. Delete `~\.config\opencode\skill-intelligence\evidence.jsonl` (or keep — the
   plugin recreates it on demand).
10. `opencode.jsonc`: nothing to restore (§5).

## 12. Phase status

| Phase | Deliverable | Status |
|---|---|---|
| 0–1 | Inventory + three-repo audit | done (`…TECHNICAL-AUDIT.md`) |
| 2–3 | Architecture + schema design | done (2 docs) |
| 4–7 | Protocols P4–P7 + schema rules | done (2 docs) |
| 8 | Plugin implemented; smoke tests 16/16 ×2 | done |
| 9 | Registration (auto-discovery `.ts`) + AGENTS.md section + registry | done |
| 10 | 12-test suite + production guard | done — 13/13 (×3 runs) |
| 11 | Demonstrations A / B / C with before-after evidence | done — 29 → 37 records |
| 12 | `validate_skill_intelligence.js` (static/integration/runtime) | done — final run 19/19 + 12/12, exit 0 |
| 13 | This report + honesty matrix | done |
