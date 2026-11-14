# Recipe: shader-driven-effects

**Intent:** postprocessing/look effects (bloom, outline, shockwave, fresnel)
around animated scenes.
**Frameworks:** three.js postprocessing (direct) · React via
`@react-three/postprocessing` if already installed
**Confidence:** PARTIALLY_INSPECTED —
`04-3d-webgl/threejs/examples/jsm/postprocessing/` + `godot-shaders/godot/Shaders/`
inventoried; `UnrealBloomPass` params read; godot effect bodies not fully read.

## Ladder (start at the first rung that holds)
1. **Material tweak** — `emissive` + `toneMapped = false` for glow (cheapest).
2. **Bloom** — UnrealBloomPass when emissive needs to *bleed*.
3. **ShaderMaterial effect** — dissolve/shockwave/fresnel per-object.
4. **Full composer chain** — only when several passes are genuinely needed.

## Bloom (three.js)
```js
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
const bloom = new UnrealBloomPass(resolution, strength, radius, threshold);
composer.addPass(bloom);
```
Observed params: `strength`, `radius`, `threshold` (high threshold = only very
bright pixels bloom).

## Effect inventory → pick by intent (from the two repos)
| Want | Source |
|---|---|
| impact ring / radial distortion | `godot-shaders …/shockwave.gdshader` |
| rim-lit energy edge | `…/fresnel_crystal.gdshader` |
| selection outline | `…/outline.gdshader` |
| barrier/force field | `…/force_field.gdshader` |
| reveal/disappear | `shader-dissolve.md` |
| screen-space refraction overlay | `…/underwater_screen_effect.gdshader` |
| ~30 more passes (SMAA/film/glitch/Bokeh/SSAO/GTAO/Output) | `threejs/examples/jsm/postprocessing/` |
| ~52 shader chunks | `threejs/examples/jsm/shaders/` |

All `godot-shaders` entries are **GDShader → GLSL translation targets** — use
`adaptation/godot-to-webgl.md`.

## Performance
- Bloom = multi-pass fullscreen work; keep radius modest and threshold high.
- Each composer pass costs a fullscreen blit — chain only what you use.
- Under R3F `demand`, `invalidate()` per driven frame.

## Dependencies rule
Check `package.json` first: if `@react-three/postprocessing` or `postprocessing`
already exists, use it. Only install if the project has nothing suitable.

## Don't
- Stack bloom + glitch + film "because presets exist".
- Claim the godot effect bodies are `DIRECTLY_INSPECTED` — they're
  `PARTIALLY_INSPECTED` until read line-by-line.
