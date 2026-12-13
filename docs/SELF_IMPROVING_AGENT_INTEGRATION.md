# Self-Improving Agent + Visual Reverse Engineering — Integration Documentation

**Date:** 2026-12-13 · **Session:** `ses_e9b35822bffe0yU8qkGJTGX6ft` · **Scope:**
master prompt Phases 0–8 — integrate persistent self-improving memory and a visual
reverse-engineering capability permanently into the existing OpenCode agent.

**Honesty note on phase numbering:** the master prompt's verbatim phase titles were
not retained in context; the table below describes each phase *as executed*. What each
phase produced is verifiable from the files and evidence cited.

---

## 1. What was integrated (overview)

Two pillars, both built by **extending what already exists** — no parallel system was
installed, no second memory database was created, no upstream file was edited.

| Pillar | Choice | Why (rejected alternatives) |
|---|---|---|
| **Self-improving memory** | Existing **MemoryGraph** (`~\.memorygraph\memory.db`, v0.14.0) + the existing **skill-intelligence** plugin/protocol/schema | **skillmem** — studied, not installed: overlaps the existing recall/tier/evidence system, and its `init --opencode` writes a plain `opencode.json` that would shadow the active `opencode.jsonc` (hazard already documented in the audit). **Memento-Skills** — study-only: it is a full alternative runtime, not a drop-in. |
| **Visual reverse engineering** | **PicassoWeb MCP** (`npx -y picassoweb`, MIT, 14 tools) + a thin new **`reference-analysis`** skill as the workflow exemplar | **design-system-extractor** — would require `chrome-devtools-mcp`, duplicating browser coverage already present. **playwright-mcp** — redundant: Playwright browsers are already installed for `web-clone`, the built-in browser tools exist, and PicassoWeb covers analysis/compare. |

Memory categories **A–E** (task anchors / workflow usage / problems / solutions /
reference facts) are documented as a derived, additive mapping in
`SKILL-INTELLIGENCE-MEMORY-SCHEMA.md` §2 — no schema, tag-vocabulary, or test change.

## 2. Phase map (as executed)

| Phase | Focus | Outcome |
|---|---|---|
| 0 | Inspect existing architecture, configs, tests, environment | Repo layout, `opencode.jsonc` schema (`McpLocalConfig`), validator §3/§4 mechanics, suite baselines, Node/npx/Chrome availability all verified before touching anything |
| 1 | Groundwork; **1.3** structured reference format | `reference-analysis` SKILL.md created with the STEP A–E workflow and the six-file `docs/references/<slug>/` format |
| 2 | Reference-analysis workflow | Skill installed via junction; routing row + "Referenced UI" note added to AGENTS.md (backup `bak-20261213-091018`, BOM/CRLF/markers intact, 256/350 words) |
| 3 | Memory categories A–E | Derived mapping added to `SKILL-INTELLIGENCE-MEMORY-SCHEMA.md` §2 (user-approved derivation) |
| 4–5 | Recall-before / store-after lifecycle | Recall-before: 2 queries (no prior RE records → routing table; skillmem audit record confirmed the not-installed decision). Store-after: 11 records, evidence-cited, tiers mapped per §5 of the schema |
| 6 | Config registration | `picassoweb` MCP entry added to `opencode.jsonc` (backup `bak-20261213-090756`); validator §4 rewritten same-change; server verified pre-registration (stdio smoke test) and post-registration (14 tools hot-loaded live) |
| 7 | Reverse-engineering test target | Full pipeline on `https://example.com` → 6 specs + replica + 7 screenshots + 2 × 100 % `compare_replica` (see §4) |
| 8 | Documentation, tests, gates, commit | This file; report §1/§2/§4/§5/§8/§11 disclosures; suite + validator green; commit (see §7) |

## 3. Implemented and tested

1. **PicassoWeb MCP registered and verified.** Backup first; entry is
   `local`, `["npx","-y","picassoweb"]`, `CHROME_EXECUTABLE_PATH` pinned to the
   installed Chrome (no 130 MB Chromium download), `timeout: 120000` for npx
   first-run. Verified **before** registration by a direct stdio JSON-RPC test
   (`initialize` → `tools/list` = 14 tools → `analyze_site`/`capture_screenshot`
   returned real data from example.com) and **after** registration by calling the
   hot-loaded `picassoweb.*` tools in this session. Validator §4 now asserts the
   exact 3-entry MCP set, JSONC parseability, and the presence of
   `CHROME_EXECUTABLE_PATH` — it fails if any entry is removed or malformed.
   **Evidence:** report §5; validator run below.
2. **`reference-analysis` skill live.** Source at
   `reference-analysis/skills/reference-analysis/SKILL.md`, junction-installed at
   `~\.config\opencode\skills\reference-analysis` (same pattern as the other 44
   skills). It orchestrates existing assets (picassoweb, web-clone fallback,
   web-to-design-md boundary, browser tools) rather than duplicating them.
3. **AGENTS.md routing.** New row (`Reference analysis / visual reverse
   engineering … → reference-analysis`) plus a 4-line "Referenced UI" note
   (inspect-before-designing, never claim an unrun inspection, specs live in
   `docs/references/<slug>/`, record method outcomes to memory).
   Backup `bak-20261213-091018`; verified: BOM present, 307 CRLF / 0 bare LF,
   6/6 Skill Intelligence markers, section 256/350 words.
4. **Memory lifecycle (P4–P7) executed end-to-end this session:**
   recall-before (2 queries) → 11 records stored with evidence provenance →
   recall-after (both queries returned the new records) → graph links
   (9 created; the first attempt with a non-enum type failed and was itself
   recorded as a problem). Production count 52 → **64** with
   `PRODUCTION_BASELINE` updated same-change (report §4; includes 1 record from
   a concurrent session, investigated and disclosed). **Evidence:** §5 below,
   report §4/§8 rows 19–22.
5. **Phase 7 pipeline — example.com.** Six specs under
   `docs/references/example-com/` (`reference-analysis.md`,
   `design-system.md`, `component-map.md`, `interaction-analysis.md`,
   `responsive-analysis.md`, `implementation-plan.md`), every claim marked
   SOURCE / PARTIAL / INFERRED; single-file replica; 7 screenshots.
   **Verification:** `compare_replica` **100 % match, 0 mismatched pixels of
   1 296 000** — run twice (local file path and HTTP); independently,
   `replica-full.jpg` is **MD5-identical** to `original-1440.jpg`
   (`2d1e2f4ca48e608aa1b62371c2554997`).
6. **Test suite: 13/13, exit 0** (`node skill-intelligence-tests/run-tests.mjs`,
   baseline 64, zero `si-test` leakage; the GUARD label is now generated from
   `PRODUCTION_BASELINE` so it cannot go stale again).
7. **Validator: 19/19 static + 12/12 integration, exit 0**
   (`node validate_skill_intelligence.js`), including
   `live count == PRODUCTION_BASELINE → both = 64`.

## 4. Implemented, not tested (honest gaps)

- **Fresh-session MCP startup.** The server hot-loaded into the running session
  after the config edit; a *new* session loading it from config at boot was not
  separately observed (requires a restart).
- **Dark-mode rendering** of the replica (`light-dark(#eee,#222)` arm) —
  INFERRED from the extracted CSS, never captured.
- **Non-Chromium browsers** — all captures are Chromium (picassoweb's engine).
- **`/s.js` behavior** — loaded by the original, not disassembled; no observable
  layout effect (PARTIAL, marked in the specs).
- **Link hover/focus states** — no custom rules exist; UA defaults are INFERRED,
  not captured (`capture_interactions` returned `triggersFound: 0`).
- **Cross-session protocol adherence** — still not claimed (report §8 row 15
  unchanged).
- **`compare_replica` as a regression test** — not scripted into the offline
  suite (requires network + Chrome).

## 5. Memory records stored this session (all in the one existing DB)

| ID | Type | Subject |
|---|---|---|
| `cf497ec6` | task | integration task anchor |
| `1aa775c7` | workflow | ponytail usage |
| `3404abf8` | workflow | unslop usage |
| `beb896ca` | workflow | web-clone usage |
| `4d317842` | workflow | reference-analysis first execution |
| `61302d59` | problem | backgrounded stdio test false failure |
| `aebeba5d` | problem | static server 404 (path separators) |
| `5ffbcce0` | problem | stale cached screenshot |
| `7d153d79` | problem | JPEG bytes under `.png` name |
| `086cd8de` | problem | `link` with non-enum relationship type |
| `d1aa2085` | solution | PicassoWeb registration pattern |

Links: anchor → 4 usages (`INVOLVES`), solution → anchor (`SOLVES`), 4 problems →
reference-analysis usage (`RELATED_TO`) = 10 relationships total. Evidence lines for
this session: `evidence.jsonl` **L1195–L1217** (shell/MCP events are not whitelisted
by the plugin — records claiming them are tagged `evidence:reflected`, per P6).

## 6. Deliberately not done (planned / rejected, with reasons)

- **skillmem / Memento-Skills / design-system-extractor / playwright-mcp** — see
  §1 table; rejection reasons recorded in the audit and in memory.
- **No second memory DB, no secrets in memory, no upstream SKILL.md edits, no
  Cursor/Codex/Cline/Antigravity config changes** — constraints held.
- **No new npm dependencies** — PicassoWeb runs via `npx -y` on demand; the repo
  gained no `package.json` entry.

## 7. Configuration changes & reversibility (all backed up)

| Change | Backup / undo |
|---|---|
| `opencode.jsonc`: + `picassoweb` MCP entry | `opencode.jsonc.bak-20261213-090756` + report §11 step 10 (validator §4 revert in same change) |
| `AGENTS.md`: + routing row + RE note | `AGENTS.md.bak-20261213-091018` (report §11 step 6) |
| `validate_skill_intelligence.js`: §4 MCP check | git-tracked; revert with the config restore (report §11 step 10) |
| `run-tests.mjs`: baseline 52 → 64 (+ dynamic GUARD label) | git-tracked; report §11 step 8 |
| New files: skill, `docs/`, schema §2 subsection | report §11 steps 5/11; inert if left in place |
| Memory: 11 records + 9 links | report §11 step 8 (delete by tag, re-derive baseline) |

## 8. Verification results (recorded 2026-12-13)

- Suite: **13/13 passed**, exit 0 (baseline 64).
- Validator: **19/19 static, 12/12 integration**, exit 0.
- AGENTS.md integrity: BOM ✓, 307 CRLF / 0 bare LF, 6/6 markers, 256/350 words.
- `compare_replica`: 100 % × 2; replica MD5 == original screenshot MD5.
- Recall-after: new records surface at rank 1 for their own queries.
- No secrets added anywhere (report §8 row 9 re-verified by T09/validator runs).
