# RESOURCE_VERIFICATION_REPORT.md — Test Evidence & Status

Generated 2026-10-17. **Scope: Phase 0/1 (read-only discovery + planning).** This report records what has actually been verified versus what is NOT YET tested. It will be extended in Phase 5 (post-migration functional testing).

**Status legend:** PASS (executed + expected result) · FAIL · PARTIAL (partially verified) · UNSUPPORTED (environment can't run it) · NOT TESTED (not yet attempted).

## A. Path & registry integrity (verified this session)

| Check | Method | Result |
|-------|--------|--------|
| Canonical registry (RESOURCE-REGISTRY.json) — 14 nested category paths exist | `Test-Path` on each | **PASS** (14/14 resolve) |
| Canonical registry parses as JSON | `ConvertFrom-Json` | **PASS** |
| Deliverable RESOURCE_INVENTORY.json parses | `ConvertFrom-Json` | **PASS** |
| Legacy `.ai-global` registry — 23 flat paths checked | `Test-Path` on each | **FAIL (as a live registry)** — 17/20 missing; only 01-ui-ux/{react-bits,skiper-ui,GSAP} resolve. Confirms it is STALE. |
| No agent config references `.ai-global` | grep across all 5 config roots | **PASS** (0 hits) |

## B. Git repository integrity (verified this session)

| Check | Method | Result |
|-------|--------|--------|
| 16 top-level repos have valid remote/branch/HEAD | `git remote get-url`, `rev-parse`, per repo | **PASS** — all 16 report a remote, branch, and HEAD. |
| Working-tree cleanliness | `git status --porcelain` count | **PASS** for 15 (dirty=0). **PARTIAL** for react-bits — 877 modified (see C). |
| 6 nested git repos detected under stable-diffusion-webui | recursive `.git` scan | **PASS** (structure recorded; not individually deep-checked). |
| Remote URLs are credible | inspection | **PASS** — remotes point to upstream GitHub orgs (e.g. greensock/GSAP, oraios/serena, usestrix/strix). img2threejs remote matches the official repo cited in the registry (img2threejs/img2threejs). |

## C. Known integrity risk (flagged, not resolved)

| Item | Finding | Status |
|------|---------|--------|
| react-bits uncommitted changes | 877 modified, 0 untracked; `core.autocrlf=true`; bulk is CRLF checkout noise but `public/llms.txt` shows a real +1-line diff | **PARTIAL / AT-RISK** — must be preserved across any move. Not discarded. Resolution required before relocating (Phase 4 gate). |
| codebase-memory-mcp.exe duplication | `.local/bin` copy AND `AppData\Local\Programs` copy both exist | **PARTIAL** — both present; not yet confirmed both are current/identical. Out of migration scope. |

## D. Agent integration — static inspection only (NOT runtime-verified)

These were confirmed by reading config files, **not** by launching each agent. Per the readiness rule, a config file alone does not prove an integration works.

| Agent | Config surface inspected | Static status | Runtime status |
|-------|--------------------------|---------------|----------------|
| Cline | rules/, mcp.json, skills/ | **PASS (static)** — mcp.json valid, skills present | **NOT TESTED** (agent not launched) |
| Codex | AGENTS.md, config.toml, rules/, skills/ | **PASS (static)** — MCP + hooks present | **NOT TESTED** |
| OpenCode | AGENTS.md, opencode.jsonc, skills/ | **PASS (static)** — opencode.jsonc valid; ponytail plugin path resolves on disk | **NOT TESTED** (plugin load not executed) |
| Cursor | rules/*.mdc, mcp.json, skills/ | **PASS (static)** | **NOT TESTED** |
| Antigravity/Gemini | GEMINI.md, config/mcp_config.json, config/skills/ | **PASS (static)** — GEMINI.md contains routing policy | **NOT TESTED** |

## E. Runtime capability tests — deferred to Phase 5

Not executed in Phase 0/1 (read-only planning). To be run after migration:

| Capability | Planned test | Status |
|------------|--------------|--------|
| Registry lookup returns correct resource | resolve each registry `id` → path → assert exists | **NOT TESTED** (post-migration) |
| Shared skills discoverable per agent | per-agent skill-load check | **NOT TESTED** |
| codebase-memory MCP initializes + read-only op | `list_projects` / `get_architecture` | **NOT TESTED** this session (CLI was verified in the 2026-10-11 readiness report; not re-run today) |
| MemoryGraph retains data + read-only query | `memorygraph recall` | **NOT TESTED** this session (previously verified 2026-10-11; must re-confirm data intact, NOT reset) |
| Browser automation vs cloud-credential services | distinguish local browserbase skill from cloud API-key services | **NOT TESTED** |
| Git history/remotes intact post-move | compare post-move inventory vs Phase 0 baseline | **NOT TESTED** (post-migration) |

## F. Summary

- **Verified now:** registry path integrity (canonical), JSON validity, 16/16 git remotes, absence of `.ai-global` references in configs, the stale nature of the legacy registry, and the SD-webui / duplicate-category / ponytail-dependency anomalies.
- **Flagged risk:** react-bits uncommitted changes; duplicated codebase-memory binaries.
- **Explicitly NOT claimed:** no agent runtime integration is proven. All five are static-inspection PASS only. MemoryGraph and codebase-memory were verified in the prior 2026-10-11 report but are marked NOT TESTED for today pending a fresh read-only confirmation in Phase 5 (without any DB reset).

**Overall Phase 0/1 posture: inventory and plan are evidence-based and ready for your review. Functional verification (Phase 5) begins only after the migration is approved and executed.**
