# Game Animation Knowledge Base

Source-grounded animation techniques extracted from open-source game/engine
repositories cloned into the canonical resource root
`C:\Users\prakul\Desktop\pulgin repos`.

**Purpose:** let agents answer, from natural-language visual intent:
which animation technique exists → where the original implementation is →
what it does → when to use it → how to adapt it to web (JS/React/Three.js/R3F).

This is a *subdirectory of the existing resource folder*, not a new ecosystem.
It is registered in `RESOURCE-REGISTRY.json` as `game-animation-knowledge`.

---

## Source repositories (all cloned locally, read-only reference)

| Local path | Upstream | License | Status |
|---|---|---|---|
| `04-3d-webgl/threejs` | mrdoob/three.js | MIT | INSPECTED (sparse: `src/`, `examples/jsm/`) |
| `04-3d-webgl/react-three-fiber` | pmndrs/react-three-fiber | MIT | INSPECTED |
| `04-3d-webgl/drei` | pmndrs/drei | MIT | INSPECTED |
| `04-3d-webgl/godot-shaders` | gdquest-demos/godot-shaders | MIT (code) / CC-BY-NC-SA (art) | INSPECTED |

Evaluated and **skipped** (not cloned, see `metadata.json` → `skipped`):
`godotengine/godot-demo-projects` (554 MB, GDScript-only, low web-direct value),
`bevyengine/bevy` (176 MB full Rust engine),
`o3de/o3de-multiplayersample` (334 MB, netcode not animation).

> The earlier `GAME_SOURCE_ROOT` (`Desktop\games`) contained only **compiled,
> pirated** game builds with no readable source — nothing was extracted from it.

---

## How agents should use this

1. Read the user's visual intent (e.g. "make the camera feel natural").
2. Match intent → capability category in `techniques/`.
3. Open the matching entry; it lists verified source file + symbol + parameters.
4. Prefer a recipe in `recipes/`; it states target frameworks and adaptation notes.
5. If the source is Godot/other-engine, follow `adaptation/godot-to-webgl.md`
   (translate the *technique*, never copy GDShader into GLSL verbatim).
6. Check `metadata.json` for machine-readable lookup (technique → category →
   source path → frameworks → confidence).

**Confidence field is mandatory on every entry:**
`DIRECTLY_INSPECTED` (symbol read in local clone) ·
`PARTIALLY_INSPECTED` (file located, only partly read) ·
`INFERRED` (technique reasoned, not yet read) ·
`ADAPTATION` (general engineering pattern, not from these repos).

No entry may cite a file, function, or parameter that was not observed in a
local clone. Nothing here comes from the compiled `Desktop\games` tree.

---

## Categories

| File | Covers |
|---|---|
| `techniques/camera-systems.md` | orbit, damping/inertia, shake, curve-follow, follow |
| `techniques/character-animation.md` | mixer, crossfade, loop modes, interpolation |
| `techniques/physics-and-motion.md` | physics adapters, spring/float, momentum, frame-rate independence |
| `techniques/shaders-and-effects.md` | dissolve, water, fresnel, noise, postprocessing |
| `techniques/environmental-animation.md` | vertex-shader wind, procedural surfaces |
| `techniques/cinematic-sequencing.md` | scene transitions, trail, scroll-driven |
| `techniques/rendering-performance.md` | R3F frame loop, allocation-in-loop rules |

Retrieval test results are recorded in `RETRIEVAL-TESTS.md`.
