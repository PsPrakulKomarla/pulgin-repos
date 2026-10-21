# RESOURCE_MIGRATION_PLAN.md — Phase 1 Proposed Move Map

**Status: PROPOSED — AWAITING YOUR APPROVAL. Nothing has been moved.**
Generated 2026-10-17. Companion to `RESOURCE_INVENTORY.json` (Phase 0).

This plan follows a **minimal-churn** principle: the canonical registry's 14 nested paths already resolve and are referenced by `GLOBAL-AGENT-POLICY.md` and `~/.gemini/GEMINI.md`. Those paths are treated as **stable** and are NOT moved. Only genuine defects are corrected.

## Decision summary

| # | Change | Risk | Reverses cleanly? | Breaks references? |
|---|--------|------|-------------------|--------------------|
| M1 | Consolidate `01-ui-ux` → `03-ui-ux\component-libraries` | LOW | Yes | No (canonical registry only uses 03-ui-ux) |
| M2 | Move 4 loose root repos into `01-agent-skills` | LOW | Yes | Registry paths updated in Phase 2; policy refs are by name |
| M3 | Quarantine `stable-diffusion-webui` out of the MapLibre repo | MEDIUM | Yes | None (not in registry/policy) |
| — | Leave all 14 registry `-main` resources in place | — | — | — |
| — | Leave `ponytail` in place (OpenCode hard-dep) | — | — | — |
| — | Leave embedded `.agents/.cursor/.opencode` motion-ui copies (CLAUDE.md dep) | — | — | — |
| — | Leave `react-bits` working tree untouched (uncommitted changes) | — | — | — |

Everything else (registry rewrite, agent-config edits, verification) is Phase 2/3/5 and happens **after** you approve this map.

## M1 — Consolidate duplicate UI/UX categories (LOW)

`01-ui-ux` and `03-ui-ux` both cover UI. Canonical registry only references `03-ui-ux` for UI; `01-ui-ux` appears only in the STALE legacy registry. Fold the three real repos into the empty `03-ui-ux\component-libraries` placeholder.

| Source | Destination | Reason | Repo status | Risk |
|--------|-------------|--------|-------------|------|
| `01-ui-ux\GSAP` | `03-ui-ux\component-libraries\GSAP` | dedupe UI category; fills placeholder | GIT, clean | LOW |
| `01-ui-ux\react-bits` | `03-ui-ux\component-libraries\react-bits` | dedupe UI category; fills placeholder | GIT, **877 dirty — preserve tree** | LOW (move only) |
| `01-ui-ux\skiper-ui` | `03-ui-ux\component-libraries\skiper-ui` | dedupe UI category; fills placeholder | GIT, clean | LOW |
| `01-ui-ux\animaster` (empty) | delete | empty placeholder | DIR | LOW |

Then remove the now-empty `01-ui-ux`. **Note:** `react-bits` has uncommitted changes (anomaly A4). A directory move preserves the working tree; do NOT run `git checkout`/`reset` before or after. Move with the repo intact.

## M2 — Relocate 4 loose root repos (LOW)

Four active skill repos sit loose at the root, polluting navigation. All are referenced by **name** (not path) in `GLOBAL-AGENT-POLICY.md` / `GEMINI.md`, and their installed skill copies are self-contained (zero back-refs). Moving the source repos is safe; only registry paths are updated in Phase 2.

| Source | Destination | Reason | Repo status | Risk |
|--------|-------------|--------|-------------|------|
| `taste-skill` | `01-agent-skills\design\taste-skill` | skill belongs in agent-skills | GIT, clean | LOW |
| `impeccable` | `01-agent-skills\design\impeccable` | skill belongs in agent-skills | GIT, clean | LOW |
| `awesome-design-skills` | `01-agent-skills\design\awesome-design-skills` | catalog belongs in agent-skills | GIT, clean | LOW |
| `img2threejs` | `01-agent-skills\3d\img2threejs` | image-to-3D skill | GIT, clean | LOW |

New parent dirs `01-agent-skills\design` and `01-agent-skills\3d` are created (currently `01-agent-skills` subdirs are empty placeholders). No installed skill copy is affected (verified: 0 hard refs to resource root across all six agent skill dirs).

## M3 — Quarantine misclassified stable-diffusion-webui (MEDIUM)

`05-visualization\maps\react-visgl-maplibre-master\stable-diffusion-webui` is AUTOMATIC1111 sd-webui (~5.36 GB, 6 nested git repos, a venv, and models) — unrelated to GIS/maps. It bloats the MapLibre resource. **Decision needed from you:**

- **Option A (recommended):** move to `99-archive\unreferenced\stable-diffusion-webui`. Reversible; reclaims the map repo as clean MapLibre source; keeps the 5.36 GB until you decide.
- **Option B:** move to a new top-level `12-ml-media\stable-diffusion-webui` if you actively use it for image generation.
- **Option C:** retire (delete) to reclaim 5.36 GB — **only** with explicit approval and after confirming no project depends on it.

The move (A/B) preserves all nested `.git` dirs. The MapLibre repo itself is a ZIP archive (no `.git`), so removing the subtree is a plain file move with no git impact on MapLibre.

## Not moving — and why

| Item | Reason left in place |
|------|----------------------|
| All 14 registry `-main` resources | Already-correct canonical paths; referenced by policy docs. Moving = churn + breakage for zero gain. |
| `00-core\agent-infrastructure\ponytail` | OpenCode `opencode.jsonc` hard-references its plugin by absolute path (A3). Move only with a coordinated config edit + plugin re-test. |
| Embedded root `.agents` / `.cursor` / `.opencode` motion-ui copies | `CLAUDE.md` depends on `.agents\skills\motion-ui\SKILL.md` (A6). |
| `react-bits` working tree | Uncommitted changes must be preserved (A4). |
| Root `node_modules` / `package.json` | Harmless install artifact; not a resource. Optional Phase 6 cleanup. |

## Execution order (upon approval)

1. **Backup / recovery** — record `git status` + `rev-parse HEAD` for every moved repo (already in the inventory).
2. **M1** — move GSAP, react-bits, skiper-ui → `03-ui-ux\component-libraries`; delete empty `animaster`; remove empty `01-ui-ux`.
3. **M2** — create `01-agent-skills\design` + `01-agent-skills\3d`; move the four repos.
4. **M3** — (await your A/B/C choice) relocate `stable-diffusion-webui`.
5. **Update references** — rewrite canonical `RESOURCE-REGISTRY.json` paths (Phase 2); update `GLOBAL-AGENT-POLICY.md` + re-sync `~/.gemini/GEMINI.md`.
6. **Validate** — re-run registry path resolution; confirm every `path` exists; check `opencode.jsonc` plugin still resolves.
7. **Diff inventories** — post-move inventory vs this Phase 0 inventory; assert no repo lost `.git`, remote, or dirty-state.

**No deletions of `.ai-global`, no reinstalls, no config overwrites, no DB resets occur in M1–M3.** Legacy cleanup is Phase 6 and requires separate approval.
