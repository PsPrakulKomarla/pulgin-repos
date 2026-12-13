# Skill Intelligence — Memory Schema

**Date:** 2026-11-19 · **Storage:** `C:\Users\prakul\.memorygraph\memory.db` (the one and only memory database — reused, never duplicated) · **Status:** design, pre-implementation

## 1. Storage facts this schema is built on (verified, not assumed)

- Table `memories` columns: `id, type, title, content, summary, tags, importance, confidence, effectiveness, usage_count, created_at, updated_at, last_accessed, version, updated_by, context` plus FTS tables (`probe:` `PRAGMA table_info`, audit §2).
- CLI surface actually available:
  - `store --type <type> --title <t> --content <c> [--tags a,b] [--importance 0.x] [--summary <s>]`
  - `update <id> [--title] [--content] [--tags] [--importance]`
  - `recall --query <nl> [--limit n] [--project <path>]`
  - `link` (relationship), `get`, `delete`, `search`, `stats`
- **Not available:** `--confidence`, `--context`, `--summary` on `update`. The native `confidence`/`effectiveness`/`usage_count`/`context` columns therefore stay at defaults for records written through the CLI. This is a documented limitation, not an accident: no direct-SQL writes are performed (audit §2, honesty note).
- **Verified at Phase 3:** `search --tags <tag>` filters by tag (clean empty result for an unknown tag, not an error); `link <from-id> <to-id> <RELATIONSHIP_TYPE> [--strength 0.5] [--confidence 0.8] [--context <description>]` — relationships can carry their own confidence and a context description. `search --type` was not observed to filter and is not relied upon.

## 2. Record types — existing enum only, no schema change

The `MemoryType` enum (source: `memory-graph-main` `models.ts`): `task, code_pattern, problem, solution, project, technology, error, fix, command, file_context, workflow, general, conversation`.

| Kind of skill-intel record | `type` used | Why |
|---|---|---|
| Task anchor ("what did I do last time for X") | `task` | matches recall patterns for prior work |
| Skill usage record ("how this skill actually performed") | `workflow` | procedure-shaped, matches `patterns` intelligence |
| Failed attempt / pitfall | `problem` (and `fix` if a fix follows) | failure is a first-class outcome, not hidden inside a success record |
| One-off outcome summary | `solution` | only when the whole task produced a reusable fix |

### Memory categories A–E (additive mapping — derived 2026-12-13)

The self-improving-agent integration prompt referenced memory categories **A–E**; the
original definitions were not present in retained context or on disk, so this mapping is
**derived from the record types above** (user-approved 2026-12-13). It is additive only:
no new record types, no new tags, no change to §3's vocabulary, no test change.

| Category | Meaning | Where it lives |
|---|---|---|
| **A — Task anchors** | what was asked, class, trigger, outcome | `type:task` records (template §4) |
| **B — Workflow / skill usage** | how a skill actually performed, deviations from its SKILL.md | `type:workflow` records |
| **C — Problems / failed attempts** | failures first-class; the fix when one follows | `type:problem`, `type:fix` |
| **D — Solutions / decisions** | reusable fixes and architectural decisions from a task | `type:solution` |
| **E — Reference / design facts** | extracted design tokens, layout/interaction facts, reference-analysis specs | **file-first**: `docs/references/<slug>/` (reference-analysis skill); optionally a `type:file_context` pointer record. Project memory, never a global rule |

Category E is deliberately file-first: specs are large, structured, and project-scoped —
memory records point at them instead of duplicating them. Recall for E-type needs runs
against the spec directory (and `memorygraph recall` for any pointer record).

## 3. Tag vocabulary (closed list — tests assert against it)

| Tag | Written by | Meaning |
|---|---|---|
| `skill-intel` | every record this system writes | the purge/scan key |
| `skill:<skill-id>` | reflection protocol | which skill the record is about (e.g. `skill:bang-motion`) |
| `class:<task-class>` | reflection protocol | task class: `backend`, `frontend`, `motion`, `docs`, `data`, `devops`, `research` |
| `tier:high` / `tier:medium` / `tier:low` / `tier:failed` | reflection protocol, updated over time | confidence tier (architecture §8) |
| `evidence:observed` | reflection protocol | at least one claim in the record cites a JSONL event |
| `evidence:reflected` | reflection protocol | no observed event; agent assertion only |
| `outcome:success` / `outcome:partial` / `outcome:failure` | reflection protocol | what actually happened |
| `si-test` | Phase 10 tests only | marks records created by the test suite for scoped assertions and purge |

A record carries exactly one tag from each applicable group. Tiers are exclusive: promoting to `tier:high` removes the previous `tier:*` tag (via `update --tags`, which replaces the tag set — write the full set each time).

## 4. Content templates (plain text; FTS-friendly; no secrets)

Common rules: no tokens/keys/stack dumps; content ≤ ~2 000 chars; paths and skill ids are safe; user-confirmed facts are stated as confirmed, everything else is hedged.

**Task anchor (`type: task`)**

```
Skill-Intel task anchor
Task: <one line, what was asked>
Class: <task-class>
Trigger: <what made it non-trivial>
Chosen: <skill ids> — <why, citing tier or routing row>
Recall: <what memorygraph recall returned that mattered, or "no prior record">
Outcome: <success|partial|failure>
Evidence: <evidence:observed with ses_… + evidence.jsonL line refs | evidence:reflected>
Lesson: <one line or "-">
```

**Skill usage (`type: workflow`)**

```
Skill-Intel usage
Skill: <skill-id>
Used for: <task-class> — <one-line task>
Actually happened: <steps taken with the skill, incl. any deviation from its SKILL.md>
Evidence: <evidence:observed (ses_…, event refs) | evidence:reflected>
Outcome: <success|partial|failure> — <verifiable result: tests run, output produced>
Tier: <tier at write time>
Deviation notes: <what the skill said vs what was done, or "-">
```

**Failure (`type: problem`)**

```
Skill-Intel failure
Skill or approach: <skill-id or approach name>
Task class: <task-class>
What failed: <observable symptom>
Cause: <root cause once known, else "under investigation">
Evidence: <observed | reflected + refs>
Avoid: <concrete rule for next time>
```

## 5. Importance mapping

| Tier in record | `importance` written |
|---|---|
| `tier:high` | 0.9 |
| `tier:medium` | 0.7 |
| `tier:low` | 0.4 |
| `tier:failed` | 0.2 |
| no tier yet (fresh anchor) | 0.5 |

`importance` influences ranking; **tags are the query key**. When a tier changes, `memorygraph update <id> --tags <full set> --importance <mapped>` keeps both in sync.

## 6. Relationships

Verified signature: `memorygraph link <from-id> <to-id> <RELATIONSHIP_TYPE> [--strength 0.5] [--confidence 0.8] [--context <description>]`. Records are connected so recall can walk them:

- task anchor → each skill usage record from that task
- skill usage → related failure records
- failure → its fix, when one exists

The exact `RelationshipType` names (`CAUSES`, `TRIGGERS`, … come from `models.ts`) are confirmed against the CLI before first use at Phase 10. Link `--confidence` is relationship-level metadata and is separate from record tiers. Link counts stay small: one anchor per task, one usage per skill per task.

## 7. Honesty tagging (the core invariant)

`evidence:observed` may only be claimed when the record cites at least one concrete event (`session id` + `evidence.jsonl` line or JSONL timestamp). Anything the agent remembers or infers is `evidence:reflected`. Tests (Phase 10) assert:

1. every `skill-intel` record has exactly one `evidence:*` tag;
2. no `evidence:observed` record exists without a citable event reference in its content;
3. tier tags exist only alongside an `outcome:*` tag (a tier without an outcome is a protocol violation).

## 8. Retention, purge, isolation

- **No secrets, ever.** Templates cap size; tests grep stored content for token-shaped strings (pattern list mirrors audit §4 redaction classes: `ghp_`, `sk-`, `AKIA`, `eyJ…`, `-----BEGIN`).
- **Purge:** `memorygraph search --tags skill-intel` (verified at Phase 3) lists them, then `delete <id>` per record; `recall --query "skill-intel"` remains a fallback. Test records additionally carry `si-test`.
- **Test isolation:** production `memory.db` must not gain test artifacts. Preferred: a redirected MemoryGraph backend via env (open item, architecture §10). Fallback: tests write only records tagged `si-test`, capture their ids, assert scoped to those ids, and delete them in teardown — production count is asserted unchanged (baseline read from `stats` at test time; 29 as of Phase 1).
- **Evidence log isolation:** the plugin honors `SKILL_INTELLIGENCE_HOME`; tests point it at a temp directory.

## 9. Worked examples (abbreviated)

```
type: task   tags: skill-intel,class:motion,skill:bang-motion,tier:high,evidence:observed,outcome:success
importance: 0.9
Content: Skill-Intel task anchor … Evidence: evidence:observed (ses_01H…, evidence.jsonl:14-19) …

type: workflow  tags: skill-intel,skill:unslop,class:frontend,tier:medium,evidence:reflected,outcome:partial
importance: 0.7
Content: Skill-Intel usage … Evidence: evidence:reflected — no plugin events before Phase 8 …

type: problem  tags: skill-intel,skill:skillmem,class:devops,tier:failed,evidence:observed,outcome:failure
importance: 0.2
Content: Skill-Intel failure … init --opencode created opencode.json beside opencode.jsonc … Avoid: never run upstream config patchers …
```
