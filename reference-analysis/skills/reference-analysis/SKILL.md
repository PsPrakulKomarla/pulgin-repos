---
name: reference-analysis
description: Visual and application reverse engineering - inspect a supplied reference (website URL, screenshot, uploaded image, UI mockup, component or animation reference, existing web app, or code repository) BEFORE implementing from it, and produce implementation-ready specs under docs/references/<slug>/. Use whenever the user provides a reference to replicate, match, or take design direction from.
---

# Skill: reference-analysis

## Purpose

Turn a supplied visual or code reference into an implementation-ready specification
through actual inspection - never through guessing - then guide implementation from
that spec and verify the result visually against the original.

## Trigger conditions

- User supplies a URL, screenshot, uploaded image, mockup, or "make it look like X".
- User points at an existing web app, component, or animation to reproduce.
- User points at an existing repository as a design/architecture reference.
- NOT for: cloning a whole site with content replacement (use `web-clone`),
  extracting only CSS tokens into design.md (use `web-to-design-md`), or shader
  effects (delegate to `web-shader-extractor`).

## Required inputs

- The reference itself (URL, image file path, repo path, or clear description).
- Target application / where the result will live (project, page, component).
- Intended functionality that must be preserved (the reference's look is a
  means, the user's requested functionality is the requirement).

## Prerequisites

- Memory recall first (AGENTS.md P5): `memorygraph recall --query "<reference type> analysis" --limit 10`
  - reuse methods that previously worked; check `tier:failed` approaches and avoid them.
- `picassoweb` MCP available (registered in opencode.jsonc; restart the session if
  its 14 tools are absent). No API key required.
- For deep clone workflows: `web-clone` skill + its Playwright scripts.

## Execution instructions

### STEP A - IDENTIFY

Classify the reference before touching any tool:

1. Reference type: `url` | `screenshot` | `image` | `mockup` | `repo` | `app` | `component` | `animation`.
2. Target application and relevant pages/components.
3. Intended functionality to preserve.
4. Visual reference, functional reference, or both.

Write this classification at the top of `reference-analysis.md`. If the type or
intent is ambiguous, ask - do not assume.

### STEP B - INSPECT (evidence only; label everything you cannot verify)

**URL / live app:**
- `analyze_site` - colors, typography, tokens, component families, metadata.
- `extract_layout` - DOM/layout tree, flex/grid, stacking, sticky/fixed.
- `capture_screenshot` - viewport + full page (save under `screenshots/`).
- `extract_responsive` - breakpoints and per-width layout trees.
- `capture_interactions` - menus, dropdowns, modals, tabs (what static analysis misses).
- `capture_motion` - frame strips + numeric curves for JS-driven motion
  (GSAP never appears in the WAAPI census - use this).
- `extract_assets` only where licensing permits (web-clone license table applies).
- Fallbacks if MCP is unavailable: `web-clone` recon scripts (Playwright is
  installed), the built-in browser tools, or `analyze_html` for local files.

**Screenshot / mockup / uploaded image (no DOM exists):**
- Analyse layout and hierarchy, estimate spacing and proportions, identify
  typography family class and visible colour relationships, draw component
  boundaries.
- Every behavioural claim is **INFERRED** unless visible in the image; mark it
  `INFERRED:` explicitly. Never present an estimate as an extraction.

**Repository reference:**
- Inspect folder structure, dependencies (`package.json`), framework, component
  architecture, important implementation patterns, reusable code.
- Use targeted reads / codebase-memory graph; do not read the whole repo.

**Animation reference:** capture with `capture_motion`; for WebGL/shader work
hand off to `web-shader-extractor` and cite its findings.

### STEP C - PRODUCE THE REFERENCE SPECIFICATION

Create `docs/references/<slug>/` (slug = lowercase-dashed host or subject).
Store screenshots and extracted assets in `docs/references/<slug>/screenshots/`.
**Never overwrite an existing analysis** - if the slug exists, create `<slug>-v2/`
or confirm with the user.

Generate, from actual inspection output only:

| File | Content |
|---|---|
| `reference-analysis.md` | STEP A classification, page inventory, evidence table (each claim: SOURCE / PARTIAL / INFERRED) |
| `design-system.md` | colours (hex + usage), typography scale, spacing/radius/shadow tokens, `:root` token block |
| `component-map.md` | component families, boundaries, key selectors/roles, states observed |
| `interaction-analysis.md` | hover/focus/click behaviour actually captured; unobserved areas listed as unknown |
| `responsive-analysis.md` | breakpoints, per-width changes, screenshots per width |
| `implementation-plan.md` | stack choice, file layout, what will be recreated vs simplified, explicit non-goals, open questions |

Evidence discipline (borrowed from web-clone): mark each conclusion `SOURCE`
(computed/extracted), `PARTIAL`, or `GUESS`. Unmarked = GUESS and must be
upgraded before it drives implementation.

### STEP D - IMPLEMENT

- Use the spec as the implementation guidance; preserve the user's functionality.
- Recreate design characteristics; do not blindly copy unrelated content or
  proprietary assets (license check first - web-clone license table).
- Keep project-specific reference facts separate from universal design knowledge
  (the spec is project memory, not a global rule).

### STEP E - VISUAL VERIFICATION

1. Serve the implementation locally.
2. `compare_replica` (picassoweb) against the original URL, or screenshot-diff
   via `web-clone` scripts if MCP is unavailable.
3. Check: layout, typography, colour, spacing, proportions, responsiveness,
   animation behaviour, interactive states.
4. Fix major differences and repeat. Record the final score honestly; record
   what could not be verified (canvas/JS nondeterminism, auth walls, etc.).

### AFTER - record to memory (P7)

- Store what worked as `workflow`/`solution` records and what failed as
  `problem` records (tags/templates in SKILL-INTELLIGENCE-MEMORY-SCHEMA.md),
  citing evidence.jsonl line numbers; note which analysis methods produced
  reliable results.
- Update **Lessons learned** below only from verified outcomes.

## Tools required

- `picassoweb` MCP (14 tools; stdio via npx, Chrome via CHROME_EXECUTABLE_PATH).
- Built-in browser tools / `web-clone` Playwright scripts as fallback.
- `memorygraph` CLI (recall before, store after).
- File tools for `docs/references/<slug>/` outputs.

## Expected outputs

- `docs/references/<slug>/` with the six files above + `screenshots/`.
- A local implementation (when Step D is in scope) + verification score.
- Memory records for reusable lessons (evidence-cited).

## Verification procedure

- Every claim in the six files carries SOURCE/PARTIAL/INFERRED.
- Screenshots exist on disk and correspond to the analyzed URL.
- `compare_replica` (or screenshot diff) run and scored; residual differences listed.
- No fabricated inspection: if a tool was not run, the file says "not inspected".

## Common errors

1. MCP tools absent in session → picassoweb registered but session not restarted.
2. npx first-run latency → server timeout; config sets `timeout: 120000`.
3. Chromium download surprise → `CHROME_EXECUTABLE_PATH` must stay in config env.
4. PicassoWeb SSRF guard blocks localhost/private IPs → pass `allowPrivateNetwork:
   true` only for trusted local dev sites.
5. Screenshot saved with `.png` name but JPEG bytes (observed with capture_screenshot
   on example.com, 2026-12-12) → check magic bytes before pixel-diffing.
6. Anti-bot / CAPTCHA / auth walls → not bypassable; document the gap, do not fake coverage.
7. GSAP-driven motion absent from WAAPI census → use `capture_motion` frame curves.
8. Vision-only references tempt confident fabrication → enforce the `INFERRED:` labels.

## Recovery procedures

- MCP down → web-clone recon scripts (Playwright browsers installed at
  `%LOCALAPPDATA%\ms-playwright`) or built-in browser tools; note the fallback in
  `reference-analysis.md`.
- Site blocks automation → analyze supplied HTML/screenshots only; state limits.
- Spec dir exists → `<slug>-v2/` or ask; never overwrite.
- Verification impossible → record `unverified` with the reason (never claim a
  comparison that was not run).

## Lessons learned

- 2026-12-12 stdio smoke test (example.com): server initializes with all 14 tools;
  `analyze_site` returned real tokens (colors #000000/#0000EE/#EEEEEE,
  system-ui 400); `capture_screenshot` wrote JPEG bytes under a .png name -
  verify magic bytes before diffing.
- 2026-12-13 (example.com full pipeline + replica): see
  `docs/references/example-com/reference-analysis.md` and the integration report.

## Version history

- v1.0.0 (2026-12-13): initial skill, created during the self-improving agent
  integration (docs/SELF_IMPROVING_AGENT_INTEGRATION.md). Orchestrates existing
  assets (picassoweb MCP, web-clone, web-to-design-md, browser tools) instead of
  duplicating them.
