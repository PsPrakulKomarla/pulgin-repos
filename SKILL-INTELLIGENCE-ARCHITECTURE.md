# Skill Intelligence — System Architecture

**Date:** 2026-11-19 · **Status:** design (Phases 2–7), pre-implementation · **Depends on:** `SKILL-INTELLIGENCE-TECHNICAL-AUDIT.md` (evidence for every claim below)

Skills loaded: `opencode` (plugin/config API), `unslop` (doc copy discipline).

## 1. Purpose

Four capabilities from the brief, and where each lives:

| Capability | Component | Phase |
|---|---|---|
| Recall prior tasks before executing | MemoryGraph `recall` protocol in AGENTS.md | 5 |
| Reason about skill selection | AGENTS.md routing table + evidence-based adjustment rules | 4 |
| Record **actual** skill-use evidence (never claims) | local V1 plugin hooks → append-only JSONL | 6 |
| Learn from success/failure with confidence tiers | tier tags + `memorygraph store/update` protocol | 7 |

The five project documents: this file, the technical audit, `SKILL-INTELLIGENCE-MEMORY-SCHEMA.md`, `SKILL-INTELLIGENCE-PROTOCOLS.md` (Phases 4–7), and the Phase 13 final report with the honesty matrix.

## 2. Design principles

1. **Evidence-first.** Observed events (hook output) outrank agent reflection; discovery ≠ execution; nothing is recorded that was not produced by a real run.
2. **Reuse before new.** Zero new runtime dependencies: MemoryGraph (installed), AGENTS.md (exists), the installed `@opencode-ai/plugin@1.18.15` SDK (exists). Rejected upstream tools: see audit §3, §5.
3. **Minimal surface.** One plugin file + one config line + one instruction section + one evidence file. Nothing else is added.
4. **Reversible.** Every addition has an exact undo (§9).
5. **Degrade, never break.** Any component can fail without taking the others down (§7). The plugin never throws into the tool pipeline.
6. **Isolate tests.** The 12-test suite must not touch production `memory.db` or the production evidence log (§10 open item: verify MemoryGraph env isolation).
7. **Honesty by construction.** Observed and reflected evidence are physically separate channels and are tagged as such in every record (audit §7).

## 3. Component inventory

| Component | Status | Location | Role |
|---|---|---|---|
| MemoryGraph CLI + `memory.db` | existing, unchanged schema | `C:\Users\prakul\.bun\bin\memorygraph.exe`, `~\.memorygraph\memory.db` | curated memory: recall, tier records, links |
| AGENTS.md skill-intelligence section | **edit at Phase 9** | `~\.config\opencode\AGENTS.md` | selection rules (P4), recall protocol (P5), reflection protocol (P6), tier definitions (P7) |
| `skill-intelligence-plugin.mjs` | **written at Phase 8** | `C:\Users\prakul\Desktop\pulgin repos\skill-intelligence-plugin.mjs` | observes `execute.after` (V2) / `tool.execute.after` (V1), appends whitelisted events |
| installed plugin copy | **live at Phase 9** | `~\.config\opencode\plugins\skill-intelligence.ts` | auto-discovered copy of the `.mjs` source (SHA-256 identical); `.ts` is the extension this build scans — `.mjs` in that dir is silently ignored |
| `evidence.jsonl` | live since Phase 8 | `~\.config\opencode\skill-intelligence\evidence.jsonl` (redirectable via `SKILL_INTELLIGENCE_HOME`) | append-only observed events |
| `opencode.jsonc` | **no project content** | `~\.config\opencode\opencode.jsonc` | ground truth: file paths in the V1 `plugin` array are rejected (`WARN configured plugin path must be a directory`); the plugins dir is auto-discovered, so no config line is needed — zero config diff at content level (mtime 2026-11-20 01:00:14Z in-place write disclosed in SKILL-INTELLIGENCE-VALIDATION-REPORT.md §5) |
| Agent History MCP | conditional, Phase 8 decision | audit §4 | session-level raw recall **only if** Phase 10 shows MemoryGraph recall is insufficient |
| SkillTrace, SkillMem | rejected | audit §3, §5 | not installed; SkillMem re-evaluation only on a demonstrated test failure (audit §7) |

Not touched: `opencode.jsonc` provider/MCP/plugin lines that already exist, both registries (except a Phase 9 registry row if the brief requires registration), GLOBAL-AGENT-POLICY.md (only where it controls this integration), and any Cursor/Codex/Cline/Antigravity file.

## 4. Data flow

```
BEFORE a non-trivial task (agent, no code)
  memorygraph recall --query "<task shape>" --limit 10
        → prior task anchors + skill usage records + tiers
  selection reasoning: routing table (static) adjusted by tiers (evidence)
        → chosen skill(s), recorded later with the reason

DURING the task (plugin, observed)
  tool.execute.before/after hooks
        → whitelist-filtered event appended to evidence.jsonl
        → never raw args, never output bodies, never secrets

AFTER the task (agent, reflection — explicitly marked as such)
  read this session's evidence.jsonl events (observed facts)
  memorygraph store/update  (task anchor, skill usage, failures)
        → tags: skill-intel, tier:*, evidence:observed|reflected
        → memorygraph link task ↔ skill-usage records
```

Channels stay separate: JSONL = observed; memory records written by the agent = reflected unless they cite a JSONL event id, in which case the cited part is observed. This is the mechanism that prevents "agent reflection" from being presented as "verified result".

## 5. Evidence model (plugin side)

Event schema, one JSON object per line (as implemented in Phase 8 — this replaces the earlier draft):

```json
{"ts":"2026-11-20T01:08:59.463Z","evidence":"observed","tool":"read","status":"ok","session":"ses_e9b3…","skill":null,"file":"C:\\…\\SKILL-INTELLIGENCE-PROTOCOLS.md"}
```

| Field | Rule |
|---|---|
| `ts` | ISO-8601 UTC timestamp |
| `evidence` | always `observed` — this channel never carries reflection |
| `tool` | tool name only |
| `status` | `ok` \| `error` (V2 `event.status`; V1: truthy output → `ok`) |
| `session` | session id when the hook exposes it (V2 `event.sessionID`, V1 `input.sessionID`) — lets P6 citations name a real session; omitted if absent |
| `skill` | skill id for skill-loader tools, else `null` |
| `file` | path for `read`/`grep`/`glob`/`edit`/`write`, else `null` |
| `name` | first token of a `bash` command **only** when it starts with `skill-intel` (self-checks), else omitted |
| caps | emitted only for whitelisted tools; no other argument values; no result bodies; no environment; line ≤ 2000 chars (`truncated:true` if longer) |

Whitelisting is the privacy boundary: the brief forbids storing secrets/tokens/large logs in memory, so the plugin records *that* a tool ran and *how it ended*, plus one short identifier where the identifier itself is safe.

## 6. Protocols (implemented as AGENTS.md instructions)

Detailed wording lives in `SKILL-INTELLIGENCE-PROTOCOLS.md` (Phases 4–7) and lands in AGENTS.md at Phase 9:

- **Selection reasoning (P4):** the existing ~800-token routing table stays the static authority; tier records adjust it — `tier:failed` for a skill on a task class → prefer the alternative or verify first; `tier:high` → prefer; no record → routing table alone.
- **Recall-before-execution (P5):** trigger = any non-trivial/multi-file/unfamiliar task; action = one `memorygraph recall`; result = chosen skills + known pitfalls, cited in the plan.
- **Post-task reflection (P6):** store one task anchor + one usage record per skill used + a `problem` record for each failed attempt; cite JSONL events where they exist; mark `evidence:reflected` where they do not.
- **Confidence tiers (P7):** see §8 below; promotion/demotion via `memorygraph update --tags … --importance …`.

## 7. Failure modes and degradation

| Failure | Effect | What still works |
|---|---|---|
| Plugin not loaded / crashes | no JSONL events | recall, selection, reflection (records become `evidence:reflected` only) |
| MemoryGraph unavailable | recall/store fail | evidence.jsonl keeps recording; session memory still in `opencode.db` |
| evidence.jsonl grows large | disk only | documented prune rule (keep last N sessions) — enforced by tests, not by code |
| Wrong tier recorded | recall ranking slightly off | `memorygraph update` corrects it; tiers are advisory (`importance`), tags are the query key |
| Agent forgets the protocol | no records written | routing table alone still functions (status quo before this project) |

The plugin wraps every hook body in try/catch and appends nothing on internal error — a monitoring tool must never break the tool pipeline it observes.

## 8. Confidence tiers (summary — full rules in protocols doc)

| Tier | Meaning | Evidence requirement | Tag | `importance` |
|---|---|---|---|---|
| high | verified | observed JSONL event **and** confirmed outcome (test pass, user confirmation), repeatable | `tier:high` | 0.9 |
| medium | probable | observed event, outcome partial or single occurrence | `tier:medium` | 0.7 |
| low | unproven | reflection only, or conflicting evidence | `tier:low` | 0.4 |
| failed | disproven | observed failure or confirmed regression tied to the approach | `tier:failed` | 0.2 |

The `memories` table also has native `confidence`/`effectiveness`/`usage_count` columns, but the CLI cannot set them (audit §2) — the schema doc records this as a deliberate, documented limitation rather than a silent workaround.

## 9. Reversibility — exact undo list

1. Delete `~\.config\opencode\plugins\skill-intelligence.ts` (the installed copy; the source in this repo is step 2). `opencode.jsonc` needs no restore — it contains no project content (ground truth: the `plugin` array rejects file paths, so registration went through the auto-discovered plugins dir instead; mtime caveat disclosed in SKILL-INTELLIGENCE-VALIDATION-REPORT.md §5).
2. Delete `pulgin repos\skill-intelligence-plugin.mjs`.
3. Optionally delete `~\.config\opencode\skill-intelligence\` (evidence log).
4. Optionally purge memory: delete records tagged `skill-intel` (ids are listed in the Phase 13 report).
5. Optionally remove the skill-intelligence section from AGENTS.md (backup `AGENTS.md.bak-20261120-063158` precedes the edit).

No schema migration, no service, no daemon, no other agent's files.

## 10. Open items — closed where ground truth arrived

- **Closed (Phase 8):** exact `tool.execute.after` V1 fields read from `dist/index.d.ts` L249–258: `{tool, sessionID, callID, args}` + `{title, output, metadata}`.
- **Closed (Phase 8/9):** the running server validates the **V2** plugin shape (`id` + `setup`); V1 `server()` kept as a fallback export. Registration is the auto-discovered `~/.config/opencode/plugins/skill-intelligence.ts` — file paths in the config `plugin` array are rejected by this build (`configured plugin path must be a directory`), and only `.ts` files in the plugins dir are scanned (`.mjs` is ignored). `opencode.jsonc` therefore carries no project content (content-level zero diff; mtime caveat in SKILL-INTELLIGENCE-VALIDATION-REPORT.md §5).
- **Closed (Phase 8):** V2 `execute.after` events carry `sessionID` (verified live: `ses_e9b35822bffe0yU8qkGJTGX6ft` recorded), so P6's "session id + line" citation is satisfiable from observed data.
- MemoryGraph test isolation: confirm whether an env var (`MEMORYGRAPH_HOME`/`MEMORYGRAPH_DB`) redirects the backend; otherwise tests scope every assertion by `skill-intel` tag and use `get`/`delete` by id (fallback plan documented). **← still open, Phase 10**
- Closed at Phase 3: `memorygraph search --tags <t>` filters by tag (returns a clean empty result for an unknown tag); `link <from> <to> <REL> [--strength] [--confidence] [--context]` is the verified link signature. `search --type` filtering was not observed to take effect and is not relied upon.
- Agent History MCP: install only if the Phase 10 recall test demonstrates the gap (audit §7).

## 11. Traceability

| Brief requirement | Component | Doc/Phase | Test (Phase 10) |
|---|---|---|---|
| recalls prior tasks | recall protocol + MemoryGraph | protocols P5 | recall-before-execution |
| reasons about skill selection | routing table + tier adjustments | protocols P4 | selection reasoning |
| records actual skill-use evidence | V1 plugin → JSONL | this doc §5 | observed vs claimed |
| learns from success/failure | tiers + store/update | protocols P7 | tier transitions |
| no new plugin repo / registry / policy / DB / skill dir | inventory §3 | — | inventory diff |
| no SkillMem unless gap demonstrated | audit §7 | — | SkillMem-conditional check |
| reversible integrations | §9 | — | rollback drill |
