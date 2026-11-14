# godot-shaders → web (GLSL/three.js/R3F) translation guide

How to port a technique from `04-3d-webgl/godot-shaders` (GDShader) to a web
stack **without** copying code. Translate the technique; reimplement the shader.

## 1. Read the intent first

Open the `.gdshader`, identify: (a) what drives the motion (usually `TIME`),
(b) what is displaced/masked (vertex? fragment? UV?), (c) which uniforms are the
tuning knobs. Write these down *before* touching GLSL.

## 2. Syntax mapping

| GDShader | WebGL2 / three.js GLSL |
|---|---|
| `shader_type spatial;` / `canvas_item;` | three.js `ShaderMaterial` (fragment+vertex already split) |
| `void vertex()` | `void main()` vertex stage → write `transformed` |
| `void fragment()` | `void main()` fragment stage |
| `VERTEX` | `transformed` (after `#include <begin_vertex>` if patching `onBeforeCompile`) |
| `MODEL_MATRIX` | `modelMatrix` |
| `WORLD_MATRIX` | `modelMatrix` (older name) |
| `INV_VIEW_MATRIX` / `CAMERA_MATRIX` | `cameraPosition` (uniform), `viewMatrix` |
| `TIME` | custom `uniform float uTime;` updated each frame |
| `COLOR` (vertex input) | `color` attribute + `vertexColors: true` |
| `uv` | `vUv` / `uv` varying |
| `uniform float x : hint_range(0,1) = 0.5;` | `uniform float x;` + JS-side `min/max` in GUI only |
| `uniform sampler2D n : hint_default_black;` | `uniform sampler2D n;` + explicit texture upload (default black ≈ supply a 1×1 black texture or `texture2D` guard) |
| `hint_normal`, `hint_albedo` | none — doc comments only |
| `NORMAL_MAP = v;` | custom normal write / `#include <normal_fragment_maps>` |
| `render_mode unshaded;` | drop lighting includes; write final color directly |
| `discard;` | same (watch overdraw/depth) |

## 3. Uniform updating (R3F / three.js)

```js
// three.js: in useFrame / animate loop
material.uniforms.uTime.value = clock.getElapsedTime();

// R3F: useState-managed uniforms object, mutated (never recreated) per frame
```
Never construct the uniforms object or textures inside the frame loop
(`rendering-performance.md` §3).

## 4. Keep lighting or go unshaded

- Patching `ShaderMaterial.onBeforeCompile` keeps three.js PBR lighting —
  correct for foliage/water in lit scenes.
- A raw `ShaderMaterial` that displaces `transformed` still receives three.js
  lighting **if** you keep the standard `<begin_vertex>` / `<project_vertex>`
  includes; else you own normals + lighting.

## 5. Vertex-color masks

The wind shaders store motion masks in **vertex colors** (`.r` leaf, `.g`
cluster, `.b` cluster amount). If your mesh has no vertex colors, either paint
them (Blender: assign per-vertex weights → export color attribute) or derive an
equivalent mask procedurally (e.g. `uv.y`, object-space height).

## 6. Validation checklist before claiming it works

1. Shader compiles (check console for GLSL errors).
2. Time actually advances (if it's static, `uTime` isn't being written).
3. Motion is frame-rate independent (it is, when time-based — but amplitude
   should not depend on frame count).
4. License: gdquest code/shaders are **MIT** (attribution retained);
   their **art assets** are CC-BY-NC-SA-4.0 — do not reuse textures/models in
   commercial closed-source work.
5. Technique confidence stays `DIRECTLY_INSPECTED`/`PARTIALLY_INSPECTED`; the
   **ported GLSL** you write is your own — label it `ADAPTATION` if you later
   register it as a new entry.

**Scope note:** only `godot-shaders` was cloned from the Godot options.
`godotengine/godot-demo-projects` (554 MB) and `bevy` (176 MB) were skipped —
GDScript scene logic and Rust ECS animation were **not** extracted.
