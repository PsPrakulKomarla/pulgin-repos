# Recipe: shader-dissolve

**Intent:** mesh/material dissolves along a noise field with a glowing edge.
**Frameworks:** three.js `ShaderMaterial` / `onBeforeCompile` · WebGL GLSL
**Confidence:** PARTIALLY_INSPECTED — source located and structure read at
`04-3d-webgl/godot-shaders/godot/Shaders/dissolve.gdshader` (variants
`dissolve2D`, `dissolve2D_mask` also present); GLSL below is an ADAPTATION
(translate, don't copy — see `adaptation/godot-to-webgl.md`).

## Use when
Spawn/despawn, character death, "reveal this product", page-transition reveals
on 3D assets.
## Avoid when
A scale/fade tween reads better (cheaper, no shader risk).

## Core idea
Each fragment has a noise value; animate a `progress` threshold; discard below
it; draw a thin colored edge band around the boundary.

## three.js fragment (ADAPTATION)
```glsl
uniform sampler2D uNoise;
uniform float uProgress;   // 0 → 1
uniform vec3  uEdgeColor;
uniform float uEdgeWidth;
varying vec2 vUv;

void main() {
  float n = texture2D(uNoise, vUv).r;
  if (n < uProgress) discard;                 // eaten away
  float edge = smoothstep(uProgress, uProgress + uEdgeWidth, n);
  vec3 col = mix(uEdgeColor, baseColor, edge); // hot rim at the boundary
  gl_FragColor = vec4(col, 1.0);
}
```
Drive `uProgress` with a tween: `uProgress.value = easeOutCubic(t)`.

## Godot source → three.js mapping (this recipe's evidence)
| GDShader | WebGL/three.js |
|---|---|
| noise texture uniform (`hint_default_black`) | `uniform sampler2D uNoise` + explicit texture |
| threshold vs `progress` | `discard` on `n < uProgress` |
| edge glow band | `smoothstep` around `uProgress` |
| `TIME`-based auto-dissolve (if used) | `uTime` uniform |

## Variants observed in the repo
- `dissolve2D` / `dissolve2D_mask` — screen-space/UI version (flat quads,
  silhouette masks) → use for DOM-backed cards or 2D reveals.

## Gotchas
- `discard` hurts early-Z; keep the edge band thin and the mesh not too large.
- Depth: dissolved interiors are hollow — pair with `side: DoubleSide` or an
  interior shell if you see through the object.
- Provide a real noise texture (or compute `gl_FragCoord`-based value noise) —
  a 1×1 black default makes it all-or-nothing.

## Don't
- Copy gdquest's art assets (CC-BY-NC-SA-4.0); the shader logic is MIT, the
  textures aren't.
- Call it `DIRECTLY_INSPECTED` unless you've read the full file body.
