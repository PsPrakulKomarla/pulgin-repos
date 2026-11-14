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

- Dataset discovery:
  09-data\dataset-catalogs\awesome-public-datasets

- Computer/browser/phone-use datasets and benchmarks:
  09-data\computer-use\Computer-Browser-Phone-Use-Agent-Datasets

- Frontend design direction, anti-slop UI quality (landing pages, portfolios, redesigns):
  taste-skill (installed skills: taste-skill / redesign-skill)

- Design critique, UI audits, anti-pattern detection, visual polish:
  impeccable (skill + `npx impeccable detect <path|url>` CLI)

- Named design-system styles as optional references (editorial, bento, brutalist, ...):
  awesome-design-skills (CATALOG ONLY — pull at most one style per project, never the whole catalog)

- Image-to-3D: rebuild a reference image as procedural, animation-ready Three.js code:
  img2threejs (agent skill; Python forge pipeline)

Division of responsibility: taste-skill = design direction and implementation quality;
impeccable = critique/audit/polish; awesome-design-skills = optional style catalog;
motion-anything = motion strategy; browserbase = rendered UI testing; web-optimization =
performance/accessibility rendering guidance; img2threejs = image-to-3D only.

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
