# shaders-and-effects

Transition/look effects from `godot-shaders` (GLSL translation) and three.js
postprocessing (directly usable JS).

---

## 1. Dissolve transition

- **Technique:** mesh dissolves along a noise field as `progress` crosses each
  fragment's noise value; a colored edge band glows at the boundary.
- **Source file:** `04-3d-webgl/godot-shaders/godot/Shaders/dissolve.gdshader`
  (variants `dissolve2D`, `dissolve2D_mask` also present).
- **Observed shape:** noise texture sampled per-UV → compare to a `progress`
  threshold → discard below threshold → draw an edge gradient in a band around
  the threshold (`edge_width` / emissive edge color).
- **Important parameters:** `progress` (0→1, animate it), noise texture/scale,
  edge width, edge color.
- **Animation driver:** any time-based `progress` (tween on click, or scroll).
  This is the standard "spawn/despawn" game effect, web-adaptable to
  page-transition reveals on 3D product shots.
- **Translation requirements:** `TIME`→`uTime`, `COLOR`→attribute, `hint_*` →
  plain uniforms; `discard` works in WebGL but is overdraw-friendly only if the
  edge band is thin. Prefer alpha-to-coverage / dither if depth issues appear.
- **Confidence:** PARTIALLY_INSPECTED (file located; structure read, full body
  not read line-by-line).

---

## 2. Other effect shaders in `godot-shaders/godot/Shaders/`

| Shader | Use | Confidence |
|---|---|---|
| `shockwave.gdshader` | radial ring distortion (impact, UI pulse) | PARTIALLY_INSPECTED |
| `fresnel_crystal.gdshader` | rim-lit crystal/energy edge | PARTIALLY_INSPECTED |
| `outline.gdshader` | inverted-hull / screen-space outline | PARTIALLY_INSPECTED |
| `force_field.gdshader` | hex/energy bubble | PARTIALLY_INSPECTED |
| `perlin_noise.gdshader` | reusable noise field | PARTIALLY_INSPECTED |
| `stylized_fire.gdshader` | scroll-noise fire | PARTIALLY_INSPECTED |
| `stylized_liquid.gdshader` | blob/liquid | PARTIALLY_INSPECTED |
| `underwater_screen_effect.gdshader` | full-screen refraction overlay | PARTIALLY_INSPECTED |
| `matcap.gdshader` | cheap studio lighting lookup | PARTIALLY_INSPECTED |

All are GDShader → GLSL translation targets; none were copied verbatim.

---

## 3. Postprocessing (three.js — direct JS, no translation needed)

- **Scene transition:** `04-3d-webgl/threejs/examples/jsm/postprocessing/RenderTransitionPass.js`
  — renders `sceneA` and `sceneB` into two render targets, then blends them
  with `uniforms.mixRatio` and an optional `tMixTexture` transition mask
  (threshold-based wipe). API observed: `setTransition(value)` sets
  `mixRatio`; `setUseTexture`, `tMixTexture`, `threshold` control the mask.
  See `recipes/scene-transition.md`.
  **Confidence:** DIRECTLY_INSPECTED (constructor, setters, `render()`, GLSL
  uniform block read).
- **Bloom:** `04-3d-webgl/threejs/examples/jsm/postprocessing/UnrealBloomPass.js`
  — params `strength`, `radius`, `threshold`. Chain via `EffectComposer`.
  **Confidence:** PARTIALLY_INSPECTED.
- **Inventory:** `examples/jsm/postprocessing/` holds ~30 passes (SMAA, film,
  glitch, Bokeh, SSAO, GTAOPass, OutputPass…); `examples/jsm/shaders/` holds
  ~52 shader chunks. Treat as the reference effect library.
  **Confidence:** PARTIALLY_INSPECTED (directory inventoried).

---

## 4. React-web convenience path

For React projects, `@react-three/postprocessing` mirrors these passes as
declarative components (same underlying `postprocessing` lib, MIT) — check
existing project deps first (ladder rung 5) before porting the three.js passes.
Only install it if the target project lacks an equivalent.
