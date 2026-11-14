# Recipe: procedural-environmental-motion

**Intent:** animate environments (foliage, grass, water) with **zero** animation
clips — all motion in the shader, driven by time + noise + masks.
**Frameworks:** three.js `ShaderMaterial` / `onBeforeCompile` · WebGL GLSL
**Confidence:** DIRECTLY_INSPECTED —
`04-3d-webgl/godot-shaders/godot/Demos/WindTrees/foliage_wind_tree_leaves.gdshader`
(translation required; see `adaptation/godot-to-webgl.md`).

## Use when
Trees/grass/flags/water/particles that sway at scale; scenes where per-object
clips would be heavy.
## Avoid when
Motion must interact with physics/collision, or the asset needs author-driven
keyframed performance.

## Technique (translated from the Godot source — ADAPTATION code)
Uniforms you need:
```glsl
uniform float uTime;
uniform float uWindAngle;     // degrees/radians, direction
uniform float uWindStrength;  // amplitude  (Godot default 1.0)
uniform float uWindSpeed;     // rate       (Godot default 0.25)
uniform float uTreeHeight;    // for the height mask
uniform sampler2D uWindNoise; // scrolling noise texture
```
Vertex stage (essence of the observed algorithm):
```glsl
void main() {
  vec3 pos = position; // GDShader VERTEX → position/transformed
  // 1. height mask: base still, canopy moves (quadratic falloff)
  float heightMask = pow(pos.y / uTreeHeight, 2.0);
  // 2. time-scrolled noise layers (lean / cluster / leaf in the source)
  float lean  = texture(uWindNoise, vec2(uTime * uWindSpeed * 0.2)).r;
  float cluster = texture(uWindNoise, vec2(uTime * uWindSpeed * 0.8 + color.g)).r;
  // 3. displace along wind vector, scaled per layer + mask
  vec3 wind = vec3(cos(uWindAngle), 0.0, sin(uWindAngle));
  pos += wind * (lean * 12.0 + cluster * 6.0 * color.b) * uWindStrength * heightMask;
  // 4. fake volume preservation (source: stretch_correction)
  pos *= 1.0 - (lean + cluster) * 0.01;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
```

## What the source actually does (evidence)
- Rodrigues `rotate()` makes the **gust direction itself oscillate** with `TIME`.
- `height_mask = pow(VERTEX.y / tree_height, 2.0)` — trunk anchored.
- **Three noise layers**: slow lean (whole branch), cluster (mid, masked by
  `COLOR.g`), leaf (fast 3D noise, masked by `COLOR.r`).
- `VERTEX *= 1 - (...) * stretch_correction` shortens as it bends →
  volume-preserving feel.
- Vertex-color channels are **painted motion masks** (author them or substitute
  `uv.y`/object height).

## three.js integration
```js
// patch standard material → keep PBR lighting
material.onBeforeCompile = (shader) => {
  shader.uniforms.uTime = timeUniform;        // shared, updated once per frame
  shader.vertexShader = `uniform float uTime;\n` + shader.vertexShader
    .replace('#include <begin_vertex>', `#include <begin_vertex>\n // displace transformed`);
};
// per frame: timeUniform.value = clock.getElapsedTime();   // mutate, don't recreate
```

## Water variant
Same pattern (`godot/Shaders/water_3d.gdshader`, `stylized_waterfall.gdshader`):
scroll UV noise + fresnel edge + a simple/`_simple` sidescroll variant exists
to show the complexity ladder.

## Don't
- Put wind on the CPU (per-vertex JS) — that's the whole point of the shader.
- Recreate uniforms/textures each frame.
- Claim this works without checking it compiles + `uTime` advances.
- Reuse gdquest **art assets** (CC-BY-NC-SA-4.0) in closed-source commercial
  work — the *shaders* are MIT, the textures/models are not.
