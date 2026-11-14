# environmental-animation

Procedural, shader-driven motion for environments — trees, grass, water, and
surfaces that move without animation clips. Primarily from `godot-shaders`
(gdquest-demos), which must be **translated** to GLSL for the web.

---

## 1. Vertex-shader wind on foliage

- **Technique:** move vertices in the vertex shader using time + noise +
  a height mask, so trees/grass sway with zero CPU cost and no clip files.
- **Source file (Godot):**
  `04-3d-webgl/godot-shaders/godot/Demos/WindTrees/foliage_wind_tree_leaves.gdshader`
  (siblings: `foliage_wind_tree_trunk.gdshader`, `foliage_wind_grass.gdshader`,
  `godot/Demos/WindGrass/unshaded.gdshader`).
- **Observed algorithm (read directly):**
  1. Uniforms: `wind_angle` (0–360°), `wind_strength` (0–12, default 1),
     `wind_frequency` (0–4, default 1), `wind_speed` (0–4, default 0.25),
     `stretch_correction` (0–0.1, default 0.01), noise textures
     `texture_wind_noise` (2D) / `texture_wind_noise3d` (3D).
  2. In `void vertex()`, the base wind vector is rotated around Z and Y by
     `TIME * wind_speed` terms (a `rotate()` Rodrigues helper) so gust direction
     itself oscillates.
  3. `height_mask = pow(VERTEX.y / tree_height, 2.0)` — trunk base barely moves,
     canopy moves most (quadratic falloff).
  4. Three noise layers are sampled, scrolling with `TIME`:
     **lean** (slow, whole-branch), **cluster** (mid, per-branch via `COLOR.g`),
     **leaf** (fast 3D, per-leaf via `COLOR.r`).
  5. `VERTEX += wind_vector * combined_*` for each layer; then
     `VERTEX *= 1.0 - (...) * stretch_correction` to fake volume preservation
     (the branch shortens as it bends).
  6. Vertex-color channels are **painted masks** (`COLOR.r` leaf, `COLOR.g`
     cluster, `COLOR.b` cluster amount) — the mesh authoring carries the motion.
- **Performance:** GPU-only, O(1) per vertex, no allocations. Ideal for many
  instances/LODs.
- **Translation requirements (GDShader → GLSL/three.js):**

  | GDShader | three.js / WebGL GLSL |
  |---|---|
  | `TIME` | `uTime` (custom uniform, set per frame) |
  | `VERTEX` | `transformed` (after `#include <begin_vertex>`) |
  | `MODEL_MATRIX` | `modelMatrix` |
  | `COLOR` | `color` attribute (enable `vertexColors`) |
  | `uniform sampler2D x : hint_default_black` | `uniform sampler2D x;` + uniform upload |
  | `hint_range(a,b)` | doc comment only (no runtime range) |
  | `NORMAL_MAP = ...` (fragment) | `normal = normalize(...)` / custom normal output |

  Put the whole motion in `onBeforeCompile` (to keep three.js lighting) or a
  full `ShaderMaterial` (if you own lighting).
- **Potential adaptation:** three.js `InstancedMesh` + this vertex stage;
  also directly applicable as a vertex stage in `MeshSurfaceSampler`-style
  procedural scenes. For DOM, the equivalent is a CSS/SVG displacement filter
  (much weaker).
- **Limitations:** purely cosmetic — no collision interaction; the height mask
  assumes growth along +Y (re-derive from your mesh's axis).
- **Confidence:** DIRECTLY_INSPECTED (uniform declarations + `vertex()` body read).

---

## 2. Procedural water surface

- **Technique:** scrolling noise/fresnel water, no simulation.
- **Source files:**
  `04-3d-webgl/godot-shaders/godot/Shaders/water_3d.gdshader`,
  `water_2d.gdshader`, `stylized_waterfall.gdshader`,
  `godot/Demos/WaterSidescroll2D/water_sidescroll_2D_full.gdshader`
  (and `_simple` variant — useful as the "start simple, add layers" ladder).
- **Observed scope:** vertex ripple + time-scrolled UV noise + fresnel edge,
  same TIME-driven approach as wind. The sidescroll demo ships a *simple* and a
  *full* version of the same effect, which is itself a useful complexity ladder.
- **Translation requirements:** same GDShader→GLSL table as above; fresnel uses
  view direction — port `VIEW_MATRIX`/`INV_VIEW_MATRIX` to `viewMatrix`/`cameraPosition`.
- **Confidence:** PARTIALLY_INSPECTED (file located; representative lines read
  via pattern scan, not full body).

---

## 3. Other environmental shader categories present

Inventory of `04-3d-webgl/godot-shaders/godot/Shaders/` (49 `.gdshader` files):
`dissolve`, `force_field`, `fresnel_crystal`, `matcap`, `outline`,
`perlin_noise`, `particle_bridge`, `shockwave`, `stylized_fire`,
`stylized_liquid`, `stylized_waterfall`, `underwater_screen_effect`,
`wind_foliage`, `wind_tree_leaves`… — see `shaders-and-effects.md` for the
effect-side ones.

**Confidence:** PARTIALLY_INSPECTED (directory inventoried).
