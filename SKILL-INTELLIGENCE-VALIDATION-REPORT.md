# Skill Intelligence — Validation Report (Phase 13)

Final report for the evidence-driven Skill Intelligence & Workflow Learning System
built on OpenCode. Companion documents: `SKILL-INTELLIGENCE-TECHNICAL-AUDIT.md` (Phase 1),
`SKILL-INTELLIGENCE-ARCHITECTURE.md` (Phases 2–3), `SKILL-INTELLIGENCE-MEMORY-SCHEMA.md`
(Phase 5), `SKILL-INTELLIGENCE-PROTOCOLS.md` (Phases 4–7). This file is the fifth and last.

Date: 2026-11-20. Maintenance update: 2026-12-12 (AGENTS.md routing rule,
baseline 44 → 52, validator check #10 durable-evidence fallback — all disclosed
below). Integration update: 2026-12-13 (picassoweb MCP registration + validator §4
rewrite, `reference-analysis` skill, `docs/` deliverables, baseline 52 → 64 — all
disclosed below). All times local (UTC+05:30) unless a `Z` suffix is shown.

---

## 1. Summary

The system adds four things to this OpenCode environment, with zero new dependencies
and — until 2026-12-13 — zero config changes (the one config change made that day,
the `picassoweb` MCP entry, is disclosed in §5 and was accompanied by a pre-edit
backup and a validator §4 rewrite in the same change):

1. **A plugin** (`skill-intelligence-plugin.mjs`, deployed as
   `~\.config\opencode\plugins\skill-intelligence.ts`) that records one whitelisted
   observed-evidence line per completed tool execution into
   `~\.config\opencode\skill-intelligence\evidence.jsonl`, including the session id.
2. **A protocol section** in `~\.config\opencode\AGENTS.md` (256 words as of
   2026-12-13, "Skill Intelligence")
   telling agents to recall from MemoryGraph before non-trivial tasks,
   adjust skill selection by confidence tier, and write tagged reflection records after.
3. **Memory records** in the existing `~\.memorygraph\memory.db` (64 records now;
   26 carry the `skill-intel` tag: 6 demonstration records + 1 milestone anchor +
   1 problem record from Phases 11–13, 7 reflection records from the
   2026-12-12 maintenance session, and 11 records from the 2026-12-13 integration
   session — ids in §4),
   with tiers mapped to importance (high 0.9 / medium 0.7 / low 0.4 / failed 0.2).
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
| `pulgin repos\skill-intelligence-tests\run-tests.mjs` | 19 019 B | `f1b6b0406c41d3b7…` | 12 tests + GUARD; `PRODUCTION_BASELINE` 64 (§4) |
| `pulgin repos\validate_skill_intelligence.js` | 26 042 B | `9863859693ccd346…` | static/integration/runtime validator; check #10 durable-evidence fallback (§6 Run 4) |
| `pulgin repos\SKILL-INTELLIGENCE-TECHNICAL-AUDIT.md` | 20 398 B | `05fbcc85e33e7eb6…` | Phase 1 |
| `pulgin repos\SKILL-INTELLIGENCE-ARCHITECTURE.md` | 12 168 B | `6259a4be970b99ba…` | Phases 2–3 |
| `pulgin repos\SKILL-INTELLIGENCE-MEMORY-SCHEMA.md` | 8 256 B | `76d4b50fbd335608…` | Phase 5 |
| `pulgin repos\SKILL-INTELLIGENCE-PROTOCOLS.md` | 9 534 B | `e65941573a984c22…` | Phases 4–7 |
| `pulgin repos\SKILL-INTELLIGENCE-VALIDATION-REPORT.md` | this file | — | Phase 13 |
| `~\.config\opencode\skill-intelligence\evidence.jsonl` | grows per tool call | — | live observed log, fully re-audited by the validator on every run (77 lines at report creation, 1 148+ at the 2026-12-12 maintenance re-run; L1–L20 lack `session`: pre-capture prefix; L21+ all carry it) |
| Temp: `…\skill-intel-demos\demo-a-style-brief.md`, `demo-c-repeat-rundown.md` | — | — | demonstration deliverables — **Temp-wiped after creation** (directory empty on 2026-12-12); existence now proven by write events L38/L50 (validator check #10 fallback, §6 Run 4) |
| `pulgin repos\reference-analysis\skills\reference-analysis\SKILL.md` | ~9 251 B | — | 2026-12-13: reference-analysis skill source; junction-installed at `~\.config\opencode\skills\reference-analysis` |
| `pulgin repos\docs\SELF_IMPROVING_AGENT_INTEGRATION.md` | — | — | 2026-12-13: Phases 0–8 integration documentation |
| `pulgin repos\docs\references\example-com\` | 6 specs + `replica/index.html` + 7 screenshots | — | 2026-12-13: Phase 7 reference-analysis pipeline output (Step C/D/E, §8 row 20) |

### Modified (this project)

| File | Change | Backup |
|---|---|---|
| `~\.config\opencode\AGENTS.md` | +1 section (201 words) after "Resource routing" (Phase 9); +1 row `ponytail` at the top of the Skill Intelligence trigger table (2026-12-12); +1 routing row `reference-analysis` + a 4-line "Referenced UI" note inside the Skill Intelligence section (2026-12-13, section 256/350 words); BOM + CRLF + 6 section markers preserved | `AGENTS.md.bak-20261120-063158` (pre-protocol), `AGENTS.md.bak-20261212-142005` (pre-ponytail-row), `AGENTS.md.bak-20261213-091018` (pre-reference-analysis) |
| `pulgin repos\RESOURCE-REGISTRY.json` | +1 entry `resources["skill-intelligence"]` (36 → 37 entries) | latest `RESOURCE-REGISTRY.json.bak-20261119-073930` — **predates this edit; no same-day backup was taken (disclosed, §5)** |
| `~\.ai-global\RESOURCE-REGISTRY.json` | same entry added; file remains byte-identical to the workspace copy | same situation |
| `pulgin repos\skill-intelligence-tests\run-tests.mjs` | `PRODUCTION_BASELINE` 29 → 35 → 36 → 37 → 44 → 52 → 64 (each deliberate, disclosed in-file and in §4) | n/a (single file, git-tracked) |
| `pulgin repos\validate_skill_intelligence.js` | §4 MCP check rewritten (2026-12-13): regex-count of 2 names → parsed-JSONC assertion of the exact 3-entry MCP set + `picassoweb` env/timeout sanity (same change as the config edit it now guards) | n/a (single file, git-tracked) |

### Untouched

- **`opencode.jsonc` — one deliberate, disclosed change on 2026-12-13:** a third
  MCP entry `picassoweb` was added (§5), with pre-edit backup
  `opencode.jsonc.bak-20261213-090756`. Validator §4 now asserts the exact 3-entry
  MCP set (parses as JSONC, `picassoweb` local + `CHROME_EXECUTABLE_PATH` present),
  and still asserts zero `skill-intelligence` references; omniroute provider +
  `{env:OMNIROUTE_API_KEY}` and both original MCP entries are intact.
  Everything else in the file is unchanged; see §5 for the full disclosure.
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

`node skill-intelligence-tests/run-tests.mjs` — final run: **13/13 passed**
(re-run 2026-12-12 after the maintenance changes below: 13/13 with baseline 52).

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
project's own failed attempts, §6) → 44 (2026-12-12: +7 unrelated records from
other sessions 2026-11-21..2026-12-10 — bolo-dukaan, opero, embarko ×2,
skill-ecosystem re-setup, trafficx, indra — investigated before bumping;
`si-test` = 0) → 45 (2026-12-12: `dc9a69c2`, kaggle zip-container, another
session 09:18Z) → 52 (2026-12-12: this session's 7 reflection records — anchor
`d3b19203`, usage `d83fb1e4`/`d311e7cc`/`c8d1d334`, problems
`00f81cc5`/`bd09f3ae`/`9afb3637`) → **64 (2026-12-13: +11 records from the
integration session** — anchor `cf497ec6`, usage `1aa775c7` (ponytail),
`3404abf8` (unslop), `beb896ca` (web-clone), `4d317842` (reference-analysis),
problems `61302d59`/`aebeba5d`/`5ffbcce0`/`7d153d79`/`086cd8de`, solution
`d1aa2085` — **plus 1 unidentified `solution` record from a concurrent session**
(the `indra-main` session was active in evidence.jsonl L1193–1201 during this
task; type counts went solution 38→39 with only one solution written here, so the
extra record is not this task's and was not deletable/attributable via the CLI —
investigated before bumping, `si-test` = 0)**. Test isolation: the suite runs against a
temp SQLite DB via `MEMORY_BACKEND`/`MEMORY_SQLITE_PATH`; production is only
read (GUARD).

---

## 5. Configuration report

- **`opencode.jsonc` — one content change, 2026-12-13: `picassoweb` MCP entry
  added.** Pre-edit backup `opencode.jsonc.bak-20261213-090756` (5 671 B) was
  taken first. The entry: `type: "local"`, `command: ["npx","-y","picassoweb"]`,
  `environment.CHROME_EXECUTABLE_PATH = "C:/Program Files/Google/Chrome/Application/chrome.exe"`
  (prevents a ~130 MB Chromium download), `timeout: 120000` (npx first-run
  latency). The server was verified **before** registration via a direct stdio
  JSON-RPC smoke test (14 tools listed, `analyze_site` returned real design
  tokens from example.com), and **after** registration by calling the hot-loaded
  tools in-session (14 `picassoweb.*` tools live). Rationale and alternatives
  rejected (design-system-extractor, playwright-mcp) are documented in
  `docs/SELF_IMPROVING_AGENT_INTEGRATION.md`. Validator §4 was rewritten in the
  same change from a "2 names in raw text" regex to a parsed-JSONC assertion of
  the exact `{assemblyai-docs, codebase-memory-mcp, picassoweb}` set plus env
  sanity — the check still fails if any entry is removed or malformed.
  **Disclosure:** the earlier mtime-only "content-level untouched" wording in
  this section no longer applies; the file now carries one deliberate edit, and
  `SKILL-INTELLIGENCE-ARCHITECTURE.md`'s "never modified" phrasing continues to
  be read as "contains no project content" (the MCP entry is infrastructure, not
  skill-intelligence content — validator still asserts zero `skill-intelligence`
  references). Creation time is still 2026-07-04 — the file was never
  delete+recreated; both writes (2026-11-20, 2026-12-13) were in-place edits.
  **New sessions pick the server up from config; the registration
  was additionally observed to hot-load into the live session.**
  The 2026-11-20 mtime disclosure below is unchanged:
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
  "contains no project content; net content unchanged **except for the disclosed
  2026-12-13 picassoweb MCP entry**", and the architecture doc has
  been footnoted accordingly.
- **AGENTS.md:** +201-word section (≤350 budget), markers verified by T05 and
  validator §3, BOM + CRLF intact, pre-edit backup retained. **2026-12-12:**
  +1 routing-table row (`ponytail`, first row of the Skill Intelligence trigger
  table) under the global skill-routing policy; backup `bak-20261212-142005`
  taken first; after the edit: BOM present, 301 CRLF / 0 bare LF, all 6
  section markers intact (T05 green). **2026-12-13:** +1 routing-table row
  (`reference-analysis`, visual reverse engineering) and a 4-line "Referenced
  UI" note appended inside the Skill Intelligence section (section words
  201 → 256, budget 350); backup `bak-20261213-091018` taken first; after the
  edit: BOM present, 307 CRLF / 0 bare LF, all 6 markers intact (verified
  directly, §8 row 21).
- **Registries:** both copies 37 entries, byte-identical (validator §5).
  **Disclosure:** no same-day backup was taken before the entry was added (latest
  backup is `bak-20261119-073930`); rollback is therefore key-removal (§11 step 7),
  not file-restore, so that no unrelated changes are lost.
- No API key, provider, permission, or `skills` key was added or changed.
  **2026-12-13 exception:** one MCP server (`picassoweb`) was added — no API key
  required (local stdio, `npx -y`, MIT-licensed), disclosed in full above and
  asserted by validator §4.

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
- **Run 4 (2026-12-12 maintenance) — first attempt red on one check:** Temp
  cleanup had wiped the two demo files, so check #10's file-exists assertion
  failed (`demo-a-style-brief.md`, `demo-c-repeat-rundown.md`). Fixed in the
  validator, not papered over: the check now passes if the file exists **or**
  `evidence.jsonl` holds a `write ok` event for that exact path, and reports
  `Temp-wiped, write event … (observed)` (L38 / L50). Original bytes are
  unrecoverable (directory exists, empty), so the fallback reads the durable
  event instead. Also changed in the same session: `PRODUCTION_BASELINE`
  44 → 52 (§4) and the disclosures you are reading. **Result: _19/19 static,
  12/12 integration, exit 0_** (recorded post-run).
- **Run 5 (2026-12-13 integration) — green on first try after the §4 rewrite:**
  the MCP check now parses `opencode.jsonc` as JSONC and asserts the exact
  `{assemblyai-docs, codebase-memory-mcp, picassoweb}` set plus
  `CHROME_EXECUTABLE_PATH`; the baseline check reports
  `live count == PRODUCTION_BASELINE → both = 64`; the new
  `docs/SELF_IMPROVING_AGENT_INTEGRATION.md` and `reference-analysis` skill are
  covered by §2's file tables. **Result: _19/19 static, 12/12 integration,
  exit 0_** (recorded post-run). The suite in the same change: **13/13, exit 0**.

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
| 10 | Tests never touch production | temp-DB env redirect; GUARD `si-test`=0, count==52 | Verified each run (2026-12-12) |
| 11 | Zero new dependencies | no install run; Node built-ins only; package.json untouched | Verified |
| 12 | `opencode.jsonc` free of project content | validator §4; creation time 2026-07-04 (never recreated) | Content verified; **mtime write at 01:00:14Z disclosed in §5, writer unattributable, no pre-image** |
| 13 | Skill loaded ≠ skill executed | bang-motion approval gate held twice; no motion code exists; record contents say so | Verified (absence + explicit record text) |
| 14 | SkillTrace / Agent History MCP / SkillMem decisions | Phase 1 audit (source-verified); adoption condition = a Phase 10–12 test failure — none occurred | Audit-based; the "recall was sufficient" conclusion is proven for these 12 tests, not for all future tasks |
| 15 | Future sessions follow the protocol unaided | — | **NOT claimed.** The section is on disk; no second-session adherence test was run |
| 16 | Recall improves outcome quality quantitatively | — | **NOT claimed.** No A/B metric exists; the demos show mechanism, not lift |
| 17 | `tier:high` validity for any record here | exactly one record holds `tier:high`: usage `d83fb1e4` (ponytail), first write under P7 — observed events (L1138 skill load, L1080–81, L1100–02 edits) + gate-confirmed output | **Claimed for that one record only.** The demos' stricter bar (rendered output executed + user-confirmed) was not lowered; every other record stays ≤ medium |
| 18 | 2026-12-12 maintenance fully disclosed | §2 (files, hashes, both AGENTS.md backups), §4 (baseline 44→52 with ids), §6 (Run 4), §11 (15 rollback ids) | Verified (static) |
| 19 | `picassoweb` MCP works end-to-end | pre-registration stdio smoke test (14 tools, real tokens from example.com); post-registration in-session tool calls; validator §4 asserts the exact 3-entry set + `CHROME_EXECUTABLE_PATH` | Verified live in-session; **fresh-session startup of the server from config not separately observed** (registration hot-loaded into the running session instead) |
| 20 | Reference-analysis pipeline produces verifiable output | `docs/references/example-com/`: 6 specs (SOURCE/PARTIAL/INFERRED marks), replica, 7 screenshots; `compare_replica` 100% match (0/1 296 000 px) twice; `replica-full.jpg` MD5 `2d1e2f4ca48e608aa1b62371c2554997` == `original-1440.jpg` | Verified (pixel-identical at 1440×900, light mode, Chromium only; dark mode and other browsers NOT verified) |
| 21 | AGENTS.md survived the 2026-12-13 edit | BOM present, 307 CRLF / 0 bare LF, 6/6 markers, section 256/350 words, backup `bak-20261213-091018` | Verified (direct check + T05 on suite run) |
| 22 | Memory records from this session persist and recall | `stats` 64 total / 10 relationships; recall-after returned the new solution + anchor + workflow and the server-404 problem as rank 1 | Verified (live CLI); cross-session recall untested |

---

## 9. Known limitations

- Tier/confidence ride on `tags` + `importance` because the MemoryGraph CLI cannot set
  native `confidence`/`context` fields (no direct-SQL writes were made).
- No unused-skill decay — deliberately absent (SkillMem's strength; audit §5/§7).
  Revisit only if a future test demonstrates the need.
- `PRODUCTION_BASELINE` is a manual constant; storing production records requires
  updating it in the same change (in-file comment says so). Concurrent sessions
  can also land records between runs — observed 2026-12-12 (`dc9a69c2`) — which
  is why the GUARD failure message says "update deliberately **or investigate**".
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

Every step is independent; stop at any point. Steps 1–9 and 11 do not touch
`opencode.jsonc`; step 10 does (it was changed on 2026-12-13, §5).

1. Delete `~\.config\opencode\plugins\skill-intelligence.ts` — the watcher unloads
   the plugin on the next change event (no config line exists to clean up).
2. Delete `pulgin repos\skill-intelligence-plugin.mjs` (source).
3. Delete `pulgin repos\skill-intelligence-tests\` (or keep — it is standalone).
4. Delete `pulgin repos\validate_skill_intelligence.js`.
5. Delete the five `pulgin repos\SKILL-INTELLIGENCE-*.md` (or keep — inert docs).
6. Restore AGENTS.md: `copy /Y "~\.config\opencode\AGENTS.md.bak-20261213-091018" "~\.config\opencode\AGENTS.md"`
   removes just the 2026-12-13 `reference-analysis` row + "Referenced UI" note
   (section returns to 201 words, ponytail row kept); restore `bak-20261212-142005`
   to also remove the ponytail row; restore `bak-20261120-063158` to remove the
   whole section (byte-original, BOM/CRLF as before). Remove backups only after verifying.
7. Registries: delete the `skill-intelligence` key from `resources` in **both**
   `RESOURCE-REGISTRY.json` copies (do **not** restore `bak-20261119-073930` — it
   predates this edit and would revert unrelated changes). Re-run
   `node validate_skill_intelligence.js` §5 to confirm 36 entries and byte-identity.
8. Memory records: `memorygraph search --tags skill-intel` → `memorygraph delete <id>`
   for each id listed there (**26 as of 2026-12-13**: the original 15 —
   4820d76a, 5dc4d0b0, 1f67b64c, 92b2edef, 5a25fdda,
   0e751ad0, 46a020a3, bdb33c1a, d3b19203, d83fb1e4, d311e7cc, c8d1d334,
   00f81cc5, bd09f3ae, 9afb3637 — plus the 11 from §4,
   cf497ec6, 1aa775c7, 3404abf8, beb896ca, 4d317842, 61302d59, aebeba5d,
   5ffbcce0, 7d153d79, 086cd8de, d1aa2085; `da3300a0` carries
   `skill-intelligence`, not `skill-intel`, and stays), then set
   `PRODUCTION_BASELINE` to the post-deletion `memorygraph stats` total
   (**38 as of 2026-12-13**: 29 pre-project + 8 unrelated-session records +
   1 concurrent-session solution; re-verify at rollback time) in `run-tests.mjs`
   **in the same change** and re-run the suite (GUARD enforces the pairing).
   The10 relationships created on 2026-12-13 are deleted together with their
   endpoint records (no separate unlink needed if the CLI cascades; verify with
   `memorygraph stats`).
9. Delete `~\.config\opencode\skill-intelligence\evidence.jsonl` (or keep — the
   plugin recreates it on demand).
10. `opencode.jsonc`: restore `opencode.jsonc.bak-20261213-090756` over it to
   remove the `picassoweb` MCP entry (the two original MCP entries and everything
    else are byte-identical in that backup), **and in the same change** revert
    validator §4's MCP check to the pre-2026-12-13 two-name assertion — otherwise
    the validator fails expecting `picassoweb`. Remove the backup only after
    `node validate_skill_intelligence.js` is green.
11. Reference-analysis skill: delete the junction
    `~\.config\opencode\skills\reference-analysis` (junction only — the target
    is not inside it), then delete `pulgin repos\reference-analysis\` and
    `pulgin repos\docs\` (integration doc + example-com specs; or keep — inert
    docs).

## 12. Phase status

| Phase | Deliverable | Status |
|---|---|---|
| 0–1 | Inventory + three-repo audit | done (`…TECHNICAL-AUDIT.md`) |
| 2–3 | Architecture + schema design | done (2 docs) |
| 4–7 | Protocols P4–P7 + schema rules | done (2 docs) |
| 8 | Plugin implemented; smoke tests 16/16 ×2 | done |
| 9 | Registration (auto-discovery `.ts`) + AGENTS.md section + registry | done |
| 10 | 12-test suite + production guard | done — 13/13 (×3 runs) |
| 11 | Demonstrations A / B / C with before-after evidence | done — 29 → 37 records (→ 52 after the 2026-12-12 maintenance, §4) |
| 12 | `validate_skill_intelligence.js` (static/integration/runtime) | done — final run 19/19 + 12/12, exit 0 |
| 13 | This report + honesty matrix | done |
| 14 | 2026-12-12 maintenance: `ponytail` routing rule, baseline 44 → 52, check #10 durable-evidence fallback | done — suite 13/13, validator 19/19 + 12/12, exit 0 |
| 15 | 2026-12-13 self-improving integration: `picassoweb` MCP + validator §4 rewrite, `reference-analysis` skill + AGENTS.md routing, memory categories A–E mapping, example.com RE pipeline, baseline 52 → 64, `docs/SELF_IMPROVING_AGENT_INTEGRATION.md` | done — suite 13/13, validator 19/19 + 12/12, exit 0 (§6 Run 5) |
