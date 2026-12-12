# Skill Intelligence — Protocols (Phases 4–7)

**Date:** 2026-11-19 · **Status:** design, pre-implementation · **Lands in:** `~\.config\opencode\AGENTS.md` at Phase 9 (wording in §6) · **Schema:** `SKILL-INTELLIGENCE-MEMORY-SCHEMA.md` · **Evidence channel:** architecture §5

Each protocol states its trigger, its steps, its honesty rules, and what Phase 10 will test.

## 1. P4 — Skill selection reasoning

**Trigger:** choosing which skill(s) to load for a task.

**Procedure:**

1. The existing routing table (~800 tokens, AGENTS.md) stays the **static authority** — it is never bypassed, only adjusted.
2. Before committing to a candidate, recall its tier records for this task class: `memorygraph recall --query "skill:<id> class:<class> tier" --limit 5` (or one combined recall per architecture §4).
3. Apply the adjustment, in priority order:

| Observed in recall | Action |
|---|---|
| `tier:failed` for this class | Do not use without re-verification; prefer the documented alternative; say so in one line |
| `tier:high` for this class | Prefer over equal routing candidates; cite the record id |
| `tier:medium` for this class | Use, but plan a verification step; cite the record id |
| No record | Routing table alone (the pre-project status quo) |

4. State the choice **and its reason** in the plan — one line, auditable.

**Honesty rules:** never invent a tier; only records physically present in `memory.db` count; loading a skill is not using it (discovery ≠ execution); loading discipline is unchanged (≤ 3 skills per task, no preloading — token budget preserved).

**Phase 10 tests target:** tier adjustment is honored (`tier:failed` record → alternative chosen); unknown skill → routing table only; reason line present.

## 2. P5 — Recall-before-execution

**Trigger:** any non-trivial task — multi-file, unfamiliar area, a task class seen before, or before writing code/docs. Not triggered by trivial one-line fixes (explicitly allowed to skip).

**Procedure:**

1. One command at task start: `memorygraph recall --query "<task class + intent>" --limit 10`.
2. Read what comes back: prior **task anchors** (what was done), **usage records** (how a skill actually performed), **problem records** (known pitfalls), and their **tiers**.
3. Fold the results into the plan: chosen approach, pitfalls to avoid, skills to load — or record "no prior record — first run of this class" (that absence is itself a fact worth storing later, per P6).
4. If MemoryGraph errors or returns nothing usable: proceed with the plan, mark "recall unavailable" — recall informs, never blocks.

**Cost control:** one recall per task start, not per file; results are read, not re-queried.

**Phase 10 tests target:** a seeded prior record is returned for the matching query; recall output changes the plan (before/after evidence in Demonstration C); missing-DB path degrades gracefully.

## 3. P6 — Post-task reflection

**Trigger:** task completion or a clean milestone, before ending the session.

**Procedure:**

1. **Collect observed facts first:** read this session's events in `evidence.jsonl` (plugin channel). Note session id and line refs for skill loads and tool outcomes.
2. **Write records** (templates: memory schema §4):
   - one **task anchor** (`type: task`);
   - one **usage record per skill actually used** (`type: workflow`) — including deviations from the skill's SKILL.md;
   - one **problem record per failed attempt** (`type: problem`), with a concrete `Avoid:` rule.
3. **Tag and rank** per schema §3–§5: exactly one `evidence:*`, one `outcome:*`, tiers only where an outcome exists; `importance` mapped from tier.
4. **Link** per schema §6: anchor → usage records → failures.
5. **Tier maintenance:** if an existing record's tier changed, `memorygraph update <id> --tags <full set> --importance <mapped>` (tags are replaced wholesale — always write the complete set).

**Honesty rules:**

- `evidence:observed` only when the content cites ≥ 1 concrete event (session id + `evidence.jsonl` line/timestamp). Everything else is `evidence:reflected`.
- Outcome claims require verifiable results — tests actually run, output actually produced, user actually confirmed. Unknown outcome → `outcome:partial` with "unverified" stated.
- Store no secrets, tokens, or full logs; content ≤ ~2 000 chars; one record per fact (no duplicates).
- Never auto-modify upstream SKILL.md files — deviations are recorded here instead.

**Phase 10 tests target:** observed-vs-reflected tagging invariant (schema §7); secret-pattern grep over stored content; a failure is stored as `problem`, not hidden in a success record.

## 4. P7 — Confidence tiers

**Definitions (unchanged from architecture §8):**

| Tier | Meaning | Evidence requirement | Tag | `importance` |
|---|---|---|---|---|
| high | verified | observed event **and** confirmed outcome; repeatable (≥ 2 consistent occurrences, or 1 + test/user confirmation) | `tier:high` | 0.9 |
| medium | probable | observed event, outcome partial or single occurrence | `tier:medium` | 0.7 |
| low | unproven | reflection only, or conflicting evidence | `tier:low` | 0.4 |
| failed | disproven | observed failure or confirmed regression tied to the approach | `tier:failed` | 0.2 |

**Lifecycle:**

- **Assignment:** at first write, per available evidence (reflected-only ⇒ at most `tier:low`; observed + partial outcome ⇒ `tier:medium`; observed + confirmed success ⇒ `tier:high`).
- **Promotion:** reflected → observed (cite the new events) → medium; a second consistent observed success on the same class → high.
- **Demotion:** any confirmed failure → `failed`, immediately. Contradicting evidence → `low`.
- **Recovery:** a `failed` record may return to `medium`/`high` only after a **new observed success** on the same class, keeping the history line "previously failed because …" in content.
- **No automatic decay:** unused-skill fading is deliberately not implemented (it is SkillMem's strength — audit §5/§7). Revisit only if a Phase 10–12 test demonstrates the need.

**Effect on recall:** `recall` ranks by `importance`, so tiers shape what surfaces: a 0.9 verified workflow outranks a 0.4 hunch; a 0.2 failure still surfaces for its class because its tags match — which is exactly what a warning should do.

**Phase 10 tests target:** tier→importance mapping; promotion requires observed evidence; demotion on confirmed failure; `update` preserves the full tag set.

## 5. Channel separation (invariant across all four protocols)

| Channel | Writer | May claim |
|---|---|---|
| `evidence.jsonl` | plugin (observed) | only that a whitelisted tool ran and how it ended |
| memory records | agent (reflected), or observed **by citation** | anything, but the tag must say which |
| AGENTS.md routing table | human/Phase 9 (static) | nothing about outcomes — it is guidance, not evidence |

No protocol may blur these: an agent's memory of success is not a test result; a loaded skill is not an executed one; a plan is not an outcome.

## 6. Planned AGENTS.md insertion (Phase 9 — exact text, ≤ ~350 words)

```markdown
### Skill Intelligence (evidence-based skill memory)

Before non-trivial tasks:
- Run `memorygraph recall --query "<task class + intent>" --limit 10`.
- Adjust selection with the results: `tier:failed` for a candidate on this class → prefer the documented alternative or verify first; `tier:high` → prefer; `tier:medium` → use and verify; no record → routing table alone. Give the reason in one line.
- Loading discipline unchanged: at most 3 skills per task, no preloading; discovery is not execution.

After a task or milestone, before ending the session:
- Read this session's observed events in `~/.config/opencode/skill-intelligence/evidence.jsonl`, if present.
- `memorygraph store` one task anchor (`task`), one usage record per skill actually used (`workflow`), one `problem` record per failed attempt — templates and tags in SKILL-INTELLIGENCE-MEMORY-SCHEMA.md.
- `evidence:observed` only when citing a real event (session id + line); otherwise `evidence:reflected`.
- Outcome claims require verifiable results (tests run, output produced, user confirmed); unknown → `outcome:partial` + "unverified".
- Tier changes: `memorygraph update <id> --tags <full set> --importance <mapped>` (high 0.9 / medium 0.7 / low 0.4 / failed 0.2).

Never store secrets, tokens, or full logs in memory. Never claim a test that was not run. Never edit upstream SKILL.md files; record deviations instead.
```

This section replaces nothing and sits beside the existing routing table; rollback is deleting this section (backup first, bang-motion convention).

## 7. Protocol → test map (input for Phase 10)

| Protocol behavior | Test expectation |
|---|---|
| P4 tier adjustment | seeded `tier:failed` changes the chosen skill; no record → routing table only |
| P5 recall | seeded prior record surfaces for matching query; DB-down path degrades, does not block |
| P6 observed tagging | observed record must cite a real JSONL event; otherwise test fails |
| P6 secret hygiene | stored content matches no token pattern (`ghp_`, `sk-`, `AKIA`, `eyJ`, `-----BEGIN`) |
| P7 mapping | tier → importance values exact (0.9/0.7/0.4/0.2) |
| P7 promotion | reflected-only record cannot be promoted to `high` |
| P7 demotion | confirmed failure → `tier:failed` + `importance 0.2` |
| P7 update integrity | `update --tags` keeps every non-tier tag |
