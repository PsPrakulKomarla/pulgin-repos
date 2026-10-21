# AGENT_RESOURCE_ACCESS.md — Discovery Instructions for All Five Agents

Generated 2026-10-17. Phase 3 design. **No agent config has been modified yet** — this documents the current verified mechanisms and the targeted changes to make after migration approval.

## Shared routing block (the concise instruction every agent should carry)

All five agents should receive this same core guidance, adapted to their native file format. Keep it short — it teaches selective discovery, not a resource dump:

> **Resource root:** `C:\Users\prakul\Desktop\pulgin repos`
> **Registry (source of truth):** `<resource root>\RESOURCE-REGISTRY.json`
> Before using any resource: (1) classify the task; (2) look up the registry entry by `useWhen`/`tags`; (3) open only that resource's path and read only the instructions you need; (4) do **not** scan the whole resource root or load unrelated repos. Routing quick-reference: architecture → `00-core\codebase-intelligence\codebase-memory-mcp-main`; prior fixes → `00-core\agent-memory\memory-graph-main`; UI/motion → `01-agent-skills\motion\...`; design direction → `taste-skill`; audit → `impeccable`; 3D charts → `04-3d-webgl\3d-charts\tricharts-main`; globe/map → `05-visualization\...`; performance → `08-performance\webgl-performance\web-optimization-main`; datasets → `09-data\...`. Full routing: see `GLOBAL-AGENT-POLICY.md`.

## Per-agent integration

### Cline
- **Global instructions:** `C:\Users\prakul\.cline\rules\` (currently `codebase-memory-mcp.md`, `ponytail.md`).
- **MCP:** `C:\Users\prakul\.cline\mcp.json` — `codebase-memory-mcp` (local exe) + `assemblyai-docs` (remote).
- **Skills:** `C:\Users\prakul\.cline\skills\` (copies).
- **Registry access:** add a rule file (e.g. `rules\registry.md`) containing the shared routing block. Reads `RESOURCE-REGISTRY.json` on demand.
- **Proposed change:** +1 rule file. Does not overwrite existing rules.

### Codex
- **Global instructions:** `C:\Users\prakul\.codex\AGENTS.md` (5936 B); rules in `rules\default.rules`.
- **MCP:** `C:\Users\prakul\.codex\config.toml` — `codebase-memory-mcp`, `assemblyai-docs`, `node_repl`; also SessionStart `hook-augment` hooks.
- **Skills:** `C:\Users\prakul\.codex\skills\` (copies + `.system`).
- **Registry access:** append the shared routing block to `AGENTS.md` (or reference it). Codex has no native JSON skill index, so the routing text is the adapter.
- **Proposed change:** append to `AGENTS.md`; do not truncate existing content.

### OpenCode
- **Global instructions:** `C:\Users\prakul\.config\opencode\AGENTS.md` (9887 B).
- **MCP + plugin + provider:** `opencode.jsonc` — MCP `codebase-memory-mcp`, `assemblyai-docs`; **plugin** `...\00-core\agent-infrastructure\ponytail\.opencode\plugins\ponytail.mjs` (absolute path — must keep resolving); provider `omniroute`.
- **Skills:** `C:\Users\prakul\.config\opencode\skills\` (copies).
- **Registry access:** routing block in `AGENTS.md`.
- **Proposed change:** append routing to `AGENTS.md`. **Do not touch the ponytail plugin path** unless ponytail moves (it isn't, in M1–M3).

### Cursor
- **Global instructions:** `C:\Users\prakul\.cursor\rules\ponytail.mdc`.
- **MCP:** `C:\Users\prakul\.cursor\mcp.json` — `codebase-memory-mcp`, `assemblyai-docs`.
- **Skills:** `C:\Users\prakul\.cursor\skills\` (+ `skills-cursor`).
- **Registry access:** add a `.mdc` rule with the shared routing block (globs/alwaysApply as desired).
- **Proposed change:** +1 `.mdc` rule. Does not overwrite `ponytail.mdc`.

### Antigravity / Gemini
- **Global instructions:** `C:\Users\prakul\.gemini\GEMINI.md` — **already contains** the full routing policy (verified: mirrors `GLOBAL-AGENT-POLICY.md`).
- **MCP:** `C:\Users\prakul\.gemini\config\mcp_config.json` — `codebase-memory` (AppData exe path), `assemblyai-docs`.
- **Skills:** `C:\Users\prakul\.gemini\config\skills\` (copies).
- **Registry access:** already present via the policy in `GEMINI.md`.
- **Proposed change:** after any resource move, re-sync `GEMINI.md` from the updated `GLOBAL-AGENT-POLICY.md`. No independent edits.

## Key caveats (do not assume)

1. **Shared skill dir ≠ universal.** Each agent reads its own skills dir; skills are copied, not linked. Moving a source repo does not break installed copies but changes the re-install path.
2. **MCP formats differ:** Cline/Cursor use `mcp.json` (`mcpServers`); Codex uses `config.toml` (`[mcp_servers.*]`); OpenCode uses `opencode.jsonc` (`mcp`); Gemini uses `mcp_config.json` (`mcpServers`). Not interchangeable.
3. **codebase-memory binary path differs** for Gemini (AppData) vs the others (`.local/bin`) — anomaly A5, unresolved, out of migration scope.
4. **Only OpenCode has a hard path dependency into the resource root** (ponytail plugin). Protect it.
