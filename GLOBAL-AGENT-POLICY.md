# Global AI Development Policy

## Core workflow

Before starting a non-trivial task:

1. Understand the current project and inspect its existing architecture.
2. Prefer existing project dependencies, components, utilities, and patterns.
3. Use Codebase Memory when understanding the repository architecture, relationships, dependencies, or impact of a change would help.
4. Use MemoryGraph to recall relevant previous fixes, decisions, patterns, errors, and workflows when available.
5. Select only the resource/skill relevant to the current task.
6. Do NOT scan or load the entire resource repository collection.
7. Do NOT add a new dependency when an existing project dependency can solve the problem.
8. Before adding a library, check package.json and existing project patterns.
9. After important fixes or architectural decisions, store the useful knowledge in MemoryGraph when available.
10. After major architectural changes, re-index the project with Codebase Memory when available.

## Resource routing

Resource root:
C:\Users\prakul\Desktop\pulgin repos

Use these resources only when relevant:

- Codebase architecture/repository understanding:
  00-core\codebase-intelligence\codebase-memory-mcp-main

- Previous fixes, decisions, errors, patterns:
  00-core\agent-memory\memory-graph-main

- UI/UX design, frontend design systems, motion design, interactive websites:
  01-agent-skills\motion\ai-ui-ux-motion-engine-main

- Reusable animated React/Next.js components:
  01-agent-skills\motion\motion-ui-skill-main

- Motion strategy, intent classification, animation technology selection:
  03-ui-ux\animation\motion-anything

- 3D charts:
  04-3d-webgl\3d-charts\tricharts-main

- 3D analytics:
  05-visualization\dashboards\3danalytics-main

- 3D globe:
  05-visualization\globes\Webgl-Data-Globe-main

- GIS/maps/WebGL mapping:
  05-visualization\maps\react-visgl-maplibre-master

- Network/graph visualization:
  05-visualization\networks\netuniverse-main

- Glass UI:
  03-ui-ux\glassmorphism\liquid-glass-react-master

- General UI references:
  03-ui-ux\references\better-web-ui-main

- Three.js/WebGL/R3F/performance knowledge:
  08-performance\webgl-performance\web-optimization-main

- Game animation, 3D graphics techniques, engine shaders, camera rigs, GPU profiling:
  game-animation-knowledge

- Dataset discovery:
  09-data\dataset-catalogs\awesome-public-datasets

- Computer/browser/phone-use datasets and benchmarks:
  09-data\computer-use\Computer-Browser-Phone-Use-Agent-Datasets

- Frontend design direction, anti-slop UI quality (landing pages, portfolios, redesigns):
  taste-skill (installed skills: taste-skill / redesign-skill)

- Design critique, UI audits, anti-pattern detection, visual polish:
  impeccable (skill + `npx impeccable detect <path|url>` CLI)
- UI design quality and anti-slop refinement:
  unslop (skill + `/unslop` trigger)

- Named design-system styles as optional references (editorial, bento, brutalist, ...):
  awesome-design-skills (CATALOG ONLY — pull at most one style per project, never the whole catalog)

- Image-to-3D: rebuild a reference image as procedural, animation-ready Three.js code:
  img2threejs (agent skill; Python forge pipeline)

Division of responsibility: game-animation-knowledge = source-grounded game/3D graphics techniques and web-adaptation recipes;
taste-skill = design direction and implementation quality;
impeccable = critique/audit/polish; awesome-design-skills = optional style catalog;
motion-anything = motion strategy; browserbase = rendered UI testing; web-optimization =
performance/accessibility rendering guidance; img2threejs = image-to-3D only.

## Animation workflow (mandatory for all motion tasks)

When a task involves UI animation, motion design, or animation technology selection:

1. **Classify intent** using `motion-intent` — map the natural-language request to a motion category (entrance, scroll-reveal, hover-press, feedback-delight, emphasis, attention, loading, text-kinetic, ambient, page-transition, video-transition, etc.).
2. **Consult the decision skill** (`animation-strategy`) — select the appropriate animation stack (CSS/Motion, GSAP, R3F+Drei, React Spring, Theatre.js, Lenis+GSAP ScrollTrigger, React Postprocessing, etc.) based on intent, project framework, and complexity.
3. **Select recipe and stack** — pick the smallest set of recipes from `motion-anything/recipes/` that satisfy the request, matching on `category`/`intent`, `canvas`/`surfaces`, `target`, `runtime`, and respecting `restraint` + `avoid_when`.
4. **Inspect source and existing dependencies** — before implementing, check the project's `package.json`, existing animation libraries, and any motion-anything recipes already in use. Do not introduce a competing animation engine for the same property.
5. **Produce with the chosen recipe** — apply the recipe's implementation files (CSS/JS/TSX) into the project, keeping durations/easings from the recipe (already MOTION-SPEC-aligned). Wire markup hooks as documented.
6. **Test and visually verify** — run the project (dev server, build, or preview.html) and verify the motion works, respects `prefers-reduced-motion`, and stays within the restraint budget. If a browser/rendering environment is available, visually confirm.

## Graphics intelligence workflow (for game/3D/shader tasks)

When a task involves game cameras, movement, 3D/WebGL rendering, shaders, materials, particles, procedural terrain, or rendering performance:

1. **Identify stack** — Determine the project engine, language, and rendering environment (Three.js/R3F, WebGL/WebGPU, Bevy, Godot, HTML5 Canvas, etc.).
2. **Discover via registry** — Route through `RESOURCE-REGISTRY.json` -> `game-animation-knowledge` (inspect `metadata.json` and `techniques/`).
3. **Inspect cited sources** — Read the cited source files and symbol implementations in `04-3d-webgl/` or `external-games/` before writing code.
4. **Verify licenses** — Confirm upstream license compatibility (MIT, Apache-2.0, GPL-3.0) and required attributions.
5. **Adapt conservatively** — Translate the underlying mathematical technique (using `recipes/` or `adaptation/godot-to-webgl.md`) to the target project architecture without copying unrelated engine bloat.
6. **Test and visually verify** — Run runnable unit checks for numerical/timing invariants; visually verify rendering in a browser or preview canvas when available.
7. **Record verified facts** — Store new architectural solutions or failure modes in MemoryGraph; do NOT claim unverified engine support or hallucinate missing files.

Boundary: Do NOT force game-engine techniques into ordinary UI animation tasks (button hover, modal reveal, page transition -> use motion-anything / motion-ui). Preserve Motion-Anything role.

## Skill routing (deterministic — check before acting)

Skills are NOT preloaded. Only a one-line description of each is visible. When a trigger
below matches, load that skill by exact ID (`@skill-id` or the `skill` tool) BEFORE producing
output. Do not load a skill "just in case".

### Always-on token savers (use by default, no trigger needed)

- **Ponytail** — simplest solution that works; never write speculative code.
- **Codebase Memory (MCP)** — for any question about structure, callers, dependencies, or
  impact, query the graph FIRST. Read a file only for the exact body of one symbol.
  Never grep-scan or read a whole repo.
- **MemoryGraph (CLI: `memorygraph`)** — before re-solving anything, recall:
  `memorygraph recall --query "<topic>" --limit 10`. After a non-obvious fix or decision:
  `memorygraph store --type solution --title "<t>" --content "<c>" --tags "<tags>"`.

### Trigger -> skill ID

| Task is about... | Load |
|---|---|
| Writing, adding, refactoring, or fixing code | `ponytail` |
| Writing or editing ANY `.md` file | `unslop` |
| Design/UI docs or a visual design system | `unslop` + `impeccable` |
| Auditing or critiquing an existing UI | `impeccable` |
| UI that looks AI-generated / needs polishing | `unslop` |
| New UI from a brief | `taste-skill`, then `impeccable` |
| Redesigning an existing site/app | `redesign-skill` |
| Cinematic motion graphics / promo videos / kinetic typography | `bang-motion` |
| Choosing an animation stack | `motion-anything` -> `decision` + `motion-intent` |
| A specific animation effect | `motion-anything` recipes |
| Drag/swipe/sheet gestures | `gestures` |
| Multi-element animation sequencing | `choreograph` |
| Expo / React Native motion | `animate-expo` |
| Web animation fundamentals | `animate` |
| Jank / frame budget / FPS | `animation-performance` |
| Naming a motion effect | `animation-vocabulary` |
| Apple-style fluid interface | `apple-design` |
| React/Next animated components | `motion-ui` |
| 3D model from an image | `img2threejs` |
| Game/3D/shader/graphics techniques | see "Graphics intelligence workflow" (resource, not a skill) |
| GSAP core / easing / tweens | `gsap-core` |
| GSAP in React | `gsap-react` |
| GSAP in Vue/Svelte | `gsap-frameworks` |
| GSAP scroll / pin / scrub | `gsap-scrolltrigger` |
| GSAP timelines / sequencing | `gsap-timeline` |
| GSAP plugins | `gsap-plugins` |
| GSAP utils | `gsap-utils` |
| GSAP performance | `gsap-performance` |
| Security pentest / OWASP | `strix` (router, 9 sub-skills) |
| Symbol search / rename / refactor | `serena` (router) |
| Browser / rendered UI testing | `browserbase` (router) |
| Site scraping / adapters | `webcmd-*` |
| Cloning a website | `web-clone` |
| Extracting a shader / WebGL effect | `web-shader-extractor` |
| Website -> design.md tokens | `web-to-design-md` |
| Reference analysis / visual reverse engineering (URL, screenshot, mockup, repo) | `reference-analysis` |
| Promotional/product video production (Remotion, Three.js, AI video) | `video-production` |
| Video editing, FFmpeg, subtitles, audio mixing, rendering | `video-editing` |
| Publishing to YouTube or Instagram Reels (approval-gated) | `social-publisher` |
| Inspecting/re-implementing authorized MCP servers & schemas | `mcp-reverse-engineering` |
| Agent audits, routing benchmarks, approval-gated evolution | `agent-evolution` |
| Recording & learning from skill usage history | `adaptive-skill-memory` |
| Worst-case data / break a UI | `break-ui` |
| Finding an uninstalled skill | `find-skills` |

### Routing rules

1. Load the matching skill before writing the output, not after.
2. Two overlapping skills -> load both; never guess between them.
3. No match -> proceed without a skill, and say so if it looks like a gap.
4. Never preload; at most 3 skills per task.
5. State which skill you loaded in one line, so the choice is auditable.
6. Optional CLI router: `C:\Users\prakul\.local\bin\skill-router.exe route "<task>"` (source in `skill-router/`, pure Rust) ranks skills/resources, checks engine gaps, and validates all 5 agent mirrors (`skill-router validate`).

### Systems & native tooling language policy (Rust / Blood)

- **Prefer Rust (or Blood when installed and appropriate)** automatically whenever a project needs a native CLI, high-throughput parser/indexer, validator, systems daemon, performance-critical module, or WebAssembly/native backend where interpreted scripts would be slow or fragile.
- **Respect existing project stacks**: do not rewrite an existing JS/TS/Python app in Rust unless native performance or a standalone CLI/tool is needed; if the project is already in Rust/Blood or needs a new systems/CLI component, default to Rust (`~/.cargo/bin/cargo.exe`, configured for `x86_64-pc-windows-gnu`).
- **Keep dependencies minimal** (Ponytail rule): prefer pure Rust stdlib before adding external crates.

### User Design & Motion Taste (Creative / Interactive Web)

- Reference benchmark: `docs/references/iamtechartist-com/` (tactile editorial craft: warm paper `#F7F4EC`, deep ink `#121225`, punchy accents, tight-tracked display headings, zero-bloat CSS/WAAPI/Matter.js physics).
- Smoothness bar: compositor-only transforms & `clip-path` wipes (`animation-timeline: view()`), `IntersectionObserver` word-split reveals (`720ms`, `70ms` stagger, `cubic-bezier(.2,.8,.2,1)`), CSS `@property` synchronized impacts, offscreen canvas glyph caching, and `prefers-reduced-motion` fallbacks (recipes in `animate/RECIPES.md`).

## Resource usage rule

Do not automatically read every resource.

First classify the task.

Examples:

- "Fix architecture bug" -> Codebase Memory
- "Fix something we solved before" -> MemoryGraph
- "Improve UI/UX" -> AI UI/UX Motion Engine
- "Add animated component" -> Motion UI Skill
- "Build 3D chart" -> TriCharts
- "Build globe" -> WebGL Data Globe
- "Build GIS visualization" -> MapLibre/vis.gl
- "Build transaction/network graph" -> NetUniverse
- "Optimize Three.js/R3F" -> Web Optimization
- "Find a dataset" -> Awesome Public Datasets
- "Evaluate computer-use agent" -> Computer/Browser/Phone dataset repository
- "Choose animation stack" -> motion-anything (animation-strategy + motion-intent)
- "Add page transition / hover effect / ambient background" -> motion-anything recipes
- "Game camera / deadzone follow / camera shake" -> game-animation-knowledge
- "3D shaders / procedural wind / dissolve / water" -> game-animation-knowledge
- "GPU timestamp profiling / R3F frame loop optimization" -> game-animation-knowledge

Load only the relevant documentation/source needed for the task.

## New project behavior

When starting a new project:

1. Inspect the project's package.json and existing structure.
2. Determine the project's framework and dependencies.
3. Identify which resources are actually relevant.
4. Reuse existing dependencies before introducing new ones.
5. Initialize/index the project with Codebase Memory when appropriate.
6. Do not copy entire repositories into the project.
7. Do not install resource dependencies unless the selected component actually requires them.

## Credit efficiency

Optimize for minimum unnecessary context and repeated exploration.

Do NOT:
- scan all resource repositories for every task
- reread the entire project when targeted inspection is sufficient
- reinstall libraries that already exist
- recreate components that already exist in the project or selected skills
- load unrelated documentation

Prefer:
- targeted searches
- existing project patterns
- Codebase Memory retrieval
- MemoryGraph recall
- skill/component lookup
- incremental indexing
