# Skill Intelligence — Upstream Technical Audit

**Date:** 2026-11-19 · **Scope:** SkillTrace, Agent History MCP, SkillMem · **Status:** evidence complete; nothing installed; no config touched

Skills loaded for this work: `opencode` (authoritative plugin/config docs) and `unslop` (per the routing table's `.md`-writing trigger; its copy discipline applies — no hype, no unverified claims).

## 1. Method

All three repositories were audited from **fresh shallow clones**, not from prior notes:

| Repo | URL | Clone HEAD | Commit date | License |
|---|---|---|---|---|
| SkillTrace | https://github.com/hideya/skilltrace | `dda2865` | 2026-08-23 | MIT |
| Agent History MCP | https://github.com/Monishkumarvr/agent-history-mcp | `96e0828` | 2026-10-31 | MIT |
| SkillMem | https://github.com/liza-studio/skillmem | `950de58` | 2026-11-08 | Apache-2.0 |

- Clones live in `C:\Users\prakul\AppData\Local\Temp\opencode\phase1-repos\` as read-only references. Nothing was installed from them.
- Evidence tags: `source:` = file:line in the clone · `README:` = upstream text · `probe:` = command output on this machine · `docs:` = official OpenCode documentation.
- README claims were checked against source wherever they mattered. Divergences and open items are in §10.
- This audit modified **no** config, registry, policy, skill, or memory file. One transient probe record was written to `memory.db` during schema verification, deleted immediately, and the DB verified back at 28 records (§10).

## 2. Target environment (probed, not assumed)

| Fact | Evidence |
|---|---|
| Windows 10.0.26300, Win32NT | `probe:` `[System.Environment]::OSVersion` |
| Python on PATH = 3.10.11; **Python 3.12 installed and is the py-launcher default**; no 3.11; no `uv`; pip 26.2.1; `mcp` module not installed | `probe:` `python --version`, `py -0p`, `pip --version`, `import mcp` → ModuleNotFoundError |
| Node v26.13.0 | `probe:` `node --version` |
| MemoryGraph CLI v0.14.0 at `C:\Users\prakul\.bun\bin\memorygraph.exe`; backend `C:\Users\prakul\.memorygraph\memory.db`; 28 records (all type `solution`), 1 relationship | `probe:` `memorygraph stats` |
| `memories` schema already contains: `type, title, content, summary, tags, importance, **confidence, effectiveness, usage_count**, last_accessed, version, updated_by, **context**` plus FTS tables | `probe:` `PRAGMA table_info(memories)` (read-only) |
| MemoryGraph CLI flags: `store --type --title --content [--tags --importance --summary]` · `update <id> [--title --content --tags --importance]` · `recall --query [--limit --project]` — **no `--confidence` / `--context` flags exist** | `probe:` command usage strings |
| OpenCode session store exists: `C:\Users\prakul\.local\share\opencode\opencode.db` = 6,357,254,144 B (+185 MB WAL); tables `session/message/part` present; 281 sessions, 18,142 messages; read-only connection opens successfully | `probe:` readonly SQLite introspection |
| OpenCode runs as a desktop app: `C:\Users\prakul\AppData\Local\Programs\@opencode-aidesktop\OpenCode.exe`; not on PATH; exact version not determined (§10) | `probe:` `where.exe opencode`, directory listing |
| Plugin SDK installed locally: `@opencode-ai/plugin@1.18.15` in `~\.config\opencode\node_modules`; config `opencode.jsonc` L10–11 uses the V1 `plugin` array (ponytail) | `probe:` package.json + config read |
| **Verified hook surface (installed type definitions):** `tool.execute.before` (`dist/index.d.ts:235`), `tool.execute.after` (`:249`), plus `chat.message`, `chat.params`, `permission.ask`, `command.execute.before`, `shell.env`, `tool.definition`. The V2 `PluginContext` in this version has **no** tool/session/event domains | `source:` `@opencode-ai/plugin@1.18.15` dist types |
| Official config docs: JSON and JSONC both supported; global file is `~/.config/opencode/opencode.json(c)`; MCP servers live under `mcp.servers.<name>`; same-directory `.json` vs `.jsonc` precedence is **not documented** | `docs:` https://opencode.ai/docs/config |
| Official plugin docs: server part = `Plugin.define({ id, setup(ctx) })`; V1 plugins load through the `plugin` array (existing ponytail proves this path works here) | `docs:` https://opencode.ai/docs/build/plugins, /build/plugins/server |

Implication for design: **observed skill-use evidence must come from V1 `tool.execute.before/after` hooks** — the only verified evidence channel in the installed SDK, and the same pattern the existing ponytail plugin already uses.

## 3. SkillTrace — rejected

**Identity.** `skilltrace` v0.3.3, `engines: node >=22` (satisfied), deps are a full web stack: react, react-router/remix, drizzle, libsql, bcryptjs, nodemailer, acorn (`source: package.json`).

**README claims vs source:**

| Claim | Source check |
|---|---|
| "Codex CLI, Claude Code, or Gemini CLI" required (README L95) | Confirmed and **hardcoded**: `trace.ts:80` `z.enum(['codex','claude_code','gemini_cli'])`; CLI prints `--agent codex|claude|gemini` (`traceskill.ts:1123`, `:1599`) |
| "macOS or Linux" required (README L96) | Confirmed: `traceskill-probe-worker.ts:313-315` — darwin → `fs_usage`, linux → `inotifywait`, **anything else throws**; graceful path exists: `passiveProbeSupport()` (`traceskill.ts:~1354`) returns `supported:false` on win32 with reason "Passive file probing is not available on … yet; semantic tracing will still run" |
| OpenCode support | **Zero case-insensitive `opencode` matches anywhere in the repo** (`probe:` recursive grep over *.ts/*.js/*.json/*.md excluding node_modules) |

**MCP and evidence quality.** `scripts/skilltrace-mcp.ts` registers `McpServer` tools — `skill_log_event` is described as "Log semantic skill-use **declarations**" (`source:` skilltrace-mcp.ts:31-37), i.e. agent self-reports, plus context/reflection tools. The observed layer is the passive file-read probe (macOS/Linux only) and parsing of Codex/Claude/Gemini execution logs (README L53).

**Persistence and privacy.** Writes `.skilltrace.json` and a `.skilltrace/` directory into the **target repo** (`source:` trace-session.ts:182, skilltrace-probe.ts:30) and **prepends an injection block into the target's `AGENTS.md`** (`source:` instruction-injection.ts:71-79). Local server only; the macOS probe may require an admin password (README L97, L102).

**Verdict: not adopted.** It has no OpenCode adapter (source-level certainty), its passive probe does not run on Windows, and its skill-use signal for OpenCode would be self-report only. Borrowable idea only: the semantic skill-use event schema (concept, not code).

## 4. Agent History MCP — primary candidate

**Identity.** Python `requires-python >=3.10` (this machine: 3.10 and 3.12 both qualify), deps `mcp[cli]>=1.9` + `rapidfuzz` (`source: pyproject.toml`, memory_sync.py import). Install: `pip install git+https://github.com/monishkumarvr/agent-history-mcp.git` (README L23); README L26 documents the Windows PATH caveat ("use `python -m …`"); README L279 says its numbers were measured on a Windows laptop.

**OpenCode compatibility — first class and read-only:**

- `sources/opencode.py:2` — "OpenCode: SQLite store at `~/.local/share/opencode/opencode*.db`"; `find_opencode_dbs` globs `opencode*.db` (`:40-45`); everything opens through `open_readonly_sqlite`.
- Schema is introspected, missing columns degrade instead of failing (`source:` opencode.py:8, :50-70 — `table_columns` guards every query).
- README L192 row: OpenCode → `~/.local/share/opencode/opencode*.db`, SQLite, read-only, "Messages, tool parts, tokens".
- **Verified against the real DB on this machine:** path matches, required `{id, session_id, data}` columns present, read-only connection opens, 281 sessions / 18,142 messages available (`probe:` §2).
- Documented caveats: the OpenCode format is undocumented and may change — parsers "degrade to skipping" (README L249); hook-based compaction checkpoints exist only for Claude/Codex (README L255) — irrelevant to our use.

**Tools (22, from `server.py` `@mcp.tool` defs):** `search_history`, `search_graph`, `list_sessions`, `get_session`, `refresh_history_index`, `suggest_skills`, `draft_skill`, `install_skill`, `skill_health`, `handoff_brief`, `session_recall`, `save_checkpoint`, `list_agent_memory`, `suggest_rules`, `sync_memory`, `analyze_sessions`, `history_report`, `score_sessions`, `get_session_scorecard`, `compare_sessions`, `find_friction_patterns`, `suggest_instruction_updates`.

**Persistence.** Own index at `~/.agent-history-mcp/history_graph.sqlite` (`source:` model.py:32-33, graph.py:27; env overrides `AGENT_HISTORY_HOME`, `AGENT_HISTORY_GRAPH_DB`) with tables `files/sessions/events/api_calls/installed_skills/messages/nodes` (graph.py:286-368) and analysis tables (analysis.py:275-315). This is a **derived index of existing session data**, not a second curated memory store — it does not compete with `memory.db`. It also writes checkpoint/handoff markdown files (compaction.py:100, analysis.py:934) and can edit a **managed block only** inside instruction files (memory_sync.py module docstring: "the only part of a file it ever edits").

**Privacy.** `redact.py` — "Every MCP tool output passes through `redact()`" enabled by default (`AGENT_HISTORY_REDACT=1`, gate at redact.py:51). Patterns cover private keys, AWS keys, GitHub tokens, `sk-` API keys, Slack tokens, Google `AIza` keys, JWTs, bearer headers, and `key=value` secrets (redact.py:15-45).

**Risks to manage at Phase 8:** `install_skill`/`draft_skill` can create files in skill directories — the integration instructions must forbid calling them without explicit approval; `sync_memory`/`suggest_instruction_updates` touch `AGENTS.md` managed blocks only.

**Verdict: primary candidate**, conditional on a demonstrated need (§7–8): adopt only if recall tests show MemoryGraph recall alone is insufficient for session-level "what did I actually do last time" recall. If adopted: hand-write one `mcp.servers.agent-history` entry (documented shape), install into an isolated environment, keep redaction at default.

## 5. SkillMem — not installed (install condition not met)

**Identity.** `requires-python >=3.11` — satisfiable here via `py -3.12` (the py-launcher default), **not** via PATH `python` (3.10.11); no `uv` on the machine. Core dep: `click`; optional `semantic` extra: `fastembed>=0.8`, `numpy>=1.26` (ONNX, CPU, local) (`source: pyproject.toml`). `install.ps1` exists; Windows scheduling is supported via schtasks (README).

**What it does (README, source spot-checked):** local SQLite skill/memory layer; FTS5 BM25 + stemming with optional ONNX embeddings; **evidence-earned strength** — "self-report does not raise strength, a passing test does", failure lowers it, unused skills decay on a schedule, dead skills are archived with backups; provenance (`owner/agent/imported/derived`) with owner-trust approval, unapproved content injected as marked data-not-instructions; SHA256 hash-chain tamper evidence (`skillmem verify`); markdown export; `$0`, no cloud, no keys.

**MCP.** `mcp_server.py` — low-level `mcp.server.Server` over stdio, "exposing skillmem as **9 tools**" (L1), docstring says "Designed to be wired into `~/.claude.json` under `mcpServers`" (L14); authorship is stamped server-side from the client handshake, "a client cannot forge authorship" (L639, L658). The deep hook integration (61 KB `hooks.py`) targets **Claude Code's six events** (README) — OpenCode would get the MCP-only path.

**OpenCode integration hazards (source-verified):**

1. **Wrong filename for this machine.** `OPENCODE_CONFIG = (".config","opencode","opencode.json")` (`source:` cli.py:869). This machine has `opencode.jsonc`. Running `init --opencode` would **create a second config file** beside the real one; same-directory `.json` vs `.jsonc` precedence is undocumented (`docs:` config page) — an unacceptable shadowing risk for a file that carries the provider and MCP configuration.
2. **Strict JSON, not JSONC.** `_read_json_config` uses plain `json.loads` and refuses to touch a file that fails to parse (cli.py `_read_json_config`). Safe-fail behavior, but it means the tool cannot manage the actual config even if pointed at it.
3. **Unverified patch shape.** `_patch_opencode_json` writes a flat `mcp.skillmem` entry `{"type":"local","command":[…],"enabled":true}` (cli.py:955-963), while current documentation shows servers under `mcp.servers.<name>`. Whether the flat shape is accepted is unverified (§10).
4. **Weaker evidence channel on OpenCode.** Its headline guarantee — strength rises only on evidence outside the agent's judgment — leans on Claude Code hooks. Via MCP-only OpenCode, reinforcement would arrive through agent-supplied tool calls, which is exactly the self-report the design tries to exclude.

**Privacy.** Local-only by design (README): plain SQLite, no LLM calls, no network; the transcript summariser runs with no tools (`--tools "" --strict-mcp-config`, README 0.10.0 section).

**Verdict: do not install.** See §7 — the brief's conditional clause is not met.

## 6. Requirement × capability matrix

| Requirement | SkillTrace | Agent History MCP | SkillMem | Existing stack (MemoryGraph + OpenCode plugin) |
|---|---|---|---|---|
| Recall prior tasks | ✗ no OpenCode data | ✓ `session_recall` / `search_history` over the real `opencode.db` | only its own DB | ✓ MemoryGraph `recall`/`search` for curated; agent-history for raw sessions |
| Reason about skill selection | — | partial (`suggest_skills`, derived) | recall tools | ✓ AGENTS.md routing table + MemoryGraph `patterns`/`context` |
| **Observed** skill-use evidence (not claims) | ✗ self-report MCP; probe is mac/linux | ✓ post-hoc tool-part index | ✗ self-report on OpenCode | ✓ **local V1 plugin: `tool.execute.before/after`, verified in installed SDK** |
| Evidence-based confidence tiers (high/medium/low/failed) | ✗ | partial (`score_sessions`, `get_session_scorecard`) | ✓ best-in-class earned-strength model | ✓ schema has `confidence/effectiveness/usage_count`; CLI encodes via `type` + `tags` + `importance` + content + `update` |
| OpenCode support | ✗ zero matches | ✓ adapter + README row + verified live schema | ✗/partial (MCP-only; patcher targets `opencode.json`, flat shape) | ✓ native |
| Windows | ✗ (README L96; win32 probe unsupported) | ✓ (README L279; readonly open verified here) | ✓ scheduling, but needs `py -3.12` | ✓ |
| Privacy | local; admin password for probe | redaction on by default, pattern list published | local, no cloud | local SQLite |
| New dependencies | npm global, heavy web stack | pip `mcp[cli]` + `rapidfuzz` | pip `click` (+ optional ONNX) | **none** (plugin uses installed SDK) |
| Reversibility | n/a | remove config entry + pip uninstall + delete `~/.agent-history-mcp` | config patcher has `_unpatch` + automatic backups | delete one array line + one file |
| Risk to existing config | n/a | low if entry is hand-written | **high if installer is run** (second config file) | low (same pattern as ponytail) |

## 7. Gap analysis — does SkillMem's install condition apply?

The brief permits SkillMem only if a **demonstrated capability gap** cannot be met by SkillTrace + Agent History MCP + MemoryGraph. Capability by capability:

1. **Recall prior tasks** → MemoryGraph `recall` (curated) + Agent History `session_recall`/`search_history` (raw sessions). Covered.
2. **Skill-selection reasoning** → AGENTS.md routing table + MemoryGraph `patterns`/`context` commands. Covered without any upstream install.
3. **Observed skill-use evidence** → local V1 plugin on `tool.execute.before/after` (the only channel verified in the installed SDK), with Agent History as post-hoc corroboration. Covered; SkillTrace cannot contribute on this platform, SkillMem would contribute self-reports.
4. **Evidence-based confidence tiers** → the `memories` table already has `confidence`, `effectiveness`, `usage_count`, `context` columns; the CLI exposes `type`, `tags`, `importance`, `content`, `summary`, and `update`, so tiers can be encoded (e.g. `tier:high|medium|low|failed` tags + importance + evidence in content) and revised as outcomes arrive. Agent History adds outcome scoring (`score_sessions`, `get_session_scorecard`). Covered with an encoding decision.

**Residual gaps SkillMem alone would close:** automatic strength-decay scheduling, per-skill earned-strength curves, hash-chain tamper evidence, and provenance/trust gating. None of these is a requirement of the brief; they are quality-of-life features.

**Decision: SkillMem is not installed.** Re-evaluate only if a Phase 10–12 test **fails specifically because** a tier transition or outcome update cannot be expressed through MemoryGraph + the plugin — a demonstrated failure, not an assumption. SkillMem remains a documented fallback with known integration hazards (§5), not a default component.

## 8. Recommendations feeding Phase 8

1. **Zero-new-dependency core (default):** MemoryGraph CLI for curated memory and tier encoding + one local V1 plugin registered next to ponytail in the existing `plugin` array for observed skill evidence. One config line, one file, reversible by deleting both. No MCP change.
2. **Agent History MCP — conditional:** add only if Phase 5 recall tests demonstrate that MemoryGraph recall cannot answer session-level recall questions. If added: hand-write `mcp.servers.agent-history` in the documented shape, install into an isolated Python environment, keep `AGENT_HISTORY_REDACT` at default (on), and instruct the agent never to call `install_skill`/`draft_skill` without explicit approval. Back up `opencode.jsonc` first (bang-motion convention: `*.bak-<timestamp>`).
3. **Never:** run `skilltrace` (wrong platform, wrong agents), run `skillmem init --opencode` (creates a shadow `opencode.json`), or let any upstream installer write to `opencode.jsonc` unattended.
4. **All later claims stay evidence-tagged** the same way as this audit: discovery ≠ execution; agent reflection ≠ verified result.

## 9. Evidence index

- Clones: `C:\Users\prakul\AppData\Local\Temp\opencode\phase1-repos\{skilltrace,agent-history-mcp,skillmem}` at commits §1.
- Official docs: https://opencode.ai/docs/config · https://opencode.ai/docs/build/plugins · https://opencode.ai/docs/build/plugins/server
- Installed API ground truth: `~\.config\opencode\node_modules\@opencode-ai\plugin\dist\index.d.ts` (hooks L235/L249), `dist\v2\promise\context.d.ts`.
- Live probes: `memorygraph store/update/recall` usage strings; `PRAGMA table_info(memories)`; read-only open of `~\.local\share\opencode\opencode.db`; `py -0p`; recursive greps described per finding.
- Related completed work: `BANG-MOTION-OPENCODE-INTEGRATION.md`, `validate_opencode_bang_motion.js` (conventions for backups, evidence, and validators mirrored by this project).

## 10. Honesty notes, divergences, open items

- **Corrected earlier assumption:** SkillMem was first judged blocked by "no Python ≥3.11". That was wrong — `py -0p` shows Python 3.12 installed and default; only PATH `python` is 3.10. The real blockers are the config-file hazards (§5), not the interpreter.
- **OpenCode exact version undetermined.** The app is a desktop install, not on PATH, and no version line was found in the service log. All API claims here rest on the installed `@opencode-ai/plugin@1.18.15` type definitions plus official docs — the exact surface this config resolves.
- **SkillMem tool names not enumerated.** The registration handler (`@server.list_tools()`) is confirmed; the README's "9 tools" claim was not itemized.
- **SkillMem flat `mcp` shape unverified** against the live schema; documentation shows `mcp.servers.*`. Treated as incompatible-until-proven.
- **SkillTrace platform/agent claims matched source** — no README/source divergence found there.
- **Agent History on OpenCode is officially "undocumented or changing"** (README L249); its parser degrades rather than fails, but schema drift is possible in future OpenCode releases — re-verify at Phase 10.
- **Transient probe:** one test record (`ee80694d-…`) was written to the production `memory.db` during schema verification and deleted in the same session; `stats` confirmed 28 records before and after.
- **This audit installed nothing and edited nothing** outside this file.
