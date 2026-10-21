# RESOURCE_ARCHITECTURE.md — Final Directory Design & Discovery Architecture

Generated 2026-10-17. Describes the target design after the approved migration (Phase 1) and registry rewrite (Phase 2).

## Design principles

1. **Single canonical root** — `C:\Users\prakul\Desktop\pulgin repos`. No second root. All resource paths are stored **relative** to it.
2. **Stable registry paths** — the 14 paths the canonical registry already uses are treated as an API and are not churned.
3. **Selective discovery** — agents read the registry, pick the one relevant resource, and read only what they need. Nobody scans all ~10 GB.
4. **No duplication of truth** — one registry (`RESOURCE-REGISTRY.json`) is the source of truth. `GLOBAL-AGENT-POLICY.md` and `~/.gemini/GEMINI.md` are human-readable *views* that must stay in sync with it, not independent copies.
5. **Skills are installed copies** — agent skill dirs hold self-contained copies; the resource root holds the canonical *source* repos.

## Target taxonomy

```
pulgin repos/
  00-core/                      # registry, architecture, discovery, audit, agent infra
    docs/                       # <-- the 5 deliverables live here
    agent-infrastructure/ponytail
    agent-memory/memory-graph-main, agent-memory-main
    codebase-intelligence/codebase-memory-mcp-main, serena
    agent-orchestration/        # (empty placeholder)
  01-agent-skills/              # reusable skills + workflows
    motion/ai-ui-ux-motion-engine-main, motion-ui-skill-main
    general/brag
    design/    taste-skill, impeccable, awesome-design-skills   # NEW (M2)
    3d/        img2threejs                                       # NEW (M2)
    accessibility/ browser/ code-review/ coding/ debugging/ security/  # placeholders
  02-development/               # (empty placeholder tree)
  03-ui-ux/                     # THE single UI/UX category (M1 dedupe)
    component-libraries/GSAP, react-bits, skiper-ui             # moved from 01-ui-ux
    glassmorphism/liquid-glass-react-master
    references/better-web-ui-main
    animation/motion-anything
    design-systems/ interaction/                                 # placeholders
  04-3d-webgl/3d-charts/tricharts-main   (+ particles/r3f/shaders/threejs/webgl/webgpu placeholders)
  05-visualization/
    dashboards/3danalytics-main
    globes/Webgl-Data-Globe-main
    maps/react-visgl-maplibre-master   # clean MapLibre after M3 removes sd-webui
    networks/netuniverse-main
    analytics/ charts/   # placeholders
  06-browser-automation/browserbase/browserbase-skills (+ agents/datasets/testing placeholders)
  07-security/penetration-testing/strix (+ refs/skills/tools/vuln placeholders)
  08-performance/webgl-performance/web-optimization-main (+ accessibility/optimization/react/web placeholders)
  09-data/
    dataset-catalogs/awesome-public-datasets
    computer-use/Computer-Browser-Phone-Use-Agent-Datasets
    benchmarks/ browser-use/ datasets/   # placeholders
  10-audio-voice/skills/assemblyai-skill (+ audio/speech/voice-agents placeholders)
  11-reference-projects/        # (empty placeholder tree)
  99-archive/
    unreferenced/stable-diffusion-webui   # NEW (M3 Option A quarantine)
    deprecated/ duplicate/ unused/         # placeholders
  RESOURCE-REGISTRY.json        # SOURCE OF TRUTH
  GLOBAL-AGENT-POLICY.md        # human-readable view of registry (must stay in sync)
  CLAUDE.md                     # motion-ui activation (depends on embedded .agents copy)
  .agents/ .cursor/ .opencode/  # embedded motion-ui skill copies (leave; CLAUDE.md dep)
  node_modules/ package.json    # root install artifact (not a resource; Phase 6 cleanup candidate)
```

Categories retained that aren't in the original proposed list: `02-development`, `10-audio-voice`, `11-reference-projects` — kept because they exist and may be filled later; removing them is optional.

## Discovery architecture — how an agent finds the right resource

The registry is the entry point. Each agent consumes it through whatever mechanism it natively supports; where an agent can't read JSON directly, a short instruction file teaches it to.

### Registry schema (Phase 2 target)

Each resource entry carries: stable `id`, `name`, `type`, `path` (root-relative), `description`, `useWhen[]`, `capabilities[]`, `tags[]`, `runtimes[]`, `agents[]`, `setup`, `verify`, `gitRemote`, `lastVerified`, `status`. Path resolution rule: `path` is joined to `resourceRoot`; the resolved absolute path must stay **inside** the root (reject `..` escapes) unless the entry is explicitly flagged `external: true`.

### How each agent reaches the registry

| Agent | Native instruction surface | How it learns the registry |
|-------|----------------------------|----------------------------|
| **Cline** | `.cline/rules/*.md`, `.cline/mcp.json`, `.cline/skills/` | A `rules/registry.md` rule points to `RESOURCE-REGISTRY.json` + the routing policy. Skills provide codebase-memory etc. |
| **Codex** | `~/.codex/AGENTS.md`, `config.toml`, `rules/default.rules`, `skills/` | `AGENTS.md` (or a rules include) carries the routing table. MCP servers defined in `config.toml`. |
| **OpenCode** | `.config/opencode/AGENTS.md`, `opencode.jsonc`, `skills/` | `AGENTS.md` carries routing; `opencode.jsonc` defines MCP + the ponytail plugin. |
| **Cursor** | `.cursor/rules/*.mdc`, `.cursor/mcp.json`, `skills/` | A `.mdc` rule embeds the routing policy. MCP in `mcp.json`. |
| **Antigravity/Gemini** | `~/.gemini/GEMINI.md`, `config/mcp_config.json`, `config/skills/` | `GEMINI.md` already mirrors the routing policy (verified). MCP in `mcp_config.json`. |

### The shared-skill reality (important)

A shared skills directory does **not** automatically work for all five agents. Each agent reads skills from its **own** dir. Today skills are **copied** into six locations (`~/.agents/skills`, `~/.cline/skills`, `~/.codex/skills`, `~/.config/opencode/skills`, `~/.cursor/skills`, `~/.gemini/config/skills`). This is verified working but inherently duplicative. Moving a *source* repo does not break installed copies (zero back-refs confirmed), but re-installing a moved skill must use the new path. Converging the six skill dirs onto one junctioned source is a **future optimization**, out of scope for this migration.

### Selective-discovery rule (encoded in every agent's instructions)

1. Classify the task.
2. Query the registry by `useWhen`/`tags` — do **not** `ls` the whole root.
3. Open only the matched resource's README/instructions.
4. If nothing matches, say so rather than scanning everything.

### One registry, synced views

- `RESOURCE-REGISTRY.json` = source of truth (machine).
- `GLOBAL-AGENT-POLICY.md` = curated human view (routing + division of responsibility).
- `~/.gemini/GEMINI.md` = a **copy** of the policy for Gemini. Any policy edit must be re-synced here. (Single-direction sync: policy → GEMINI.md. Never edit GEMINI.md independently.)

## Recovery architecture

- Every Git repo keeps its `.git`; a directory move is reversible by moving back (inventory records pre-move `remote`/`branch`/`head`/`dirty`).
- ZIP archives have no VCS; moves are plain file relocates — reversibility comes from moving back.
- `.ai-global` is retained untouched until Phase 6, so the legacy registry remains as a fallback reference.
- The Phase 0 `RESOURCE_INVENTORY.json` is the baseline for post-migration diffing.
