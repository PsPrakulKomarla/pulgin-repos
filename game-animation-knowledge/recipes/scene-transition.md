# Recipe: scene-transition

**Intent:** cut-free blend/wipe between two scenes or product states.
**Frameworks:** three.js postprocessing · React (via `@react-three/postprocessing`
if already a dep)
**Confidence:** DIRECTLY_INSPECTED —
`04-3d-webgl/threejs/examples/jsm/postprocessing/RenderTransitionPass.js`.

## Use when
Route/page transitions on a 3D site, "before → after" product states,
level/room travel.
## Avoid when
A camera flythrough alone sells it (cheaper — one render, see
`cinematic-camera-follow`) or when a DOM crossfade suffices.

## three.js
```js
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderTransitionPass } from 'three/addons/postprocessing/RenderTransitionPass.js';

const pass = new RenderTransitionPass(sceneA, cameraA, sceneB, cameraB);
const composer = new EffectComposer(renderer);
composer.addPass(pass);

// per frame, drive 0 → 1 with YOUR easing (the pass has none built in)
pass.setTransition(t);          // sets uniforms.mixRatio
```
Observed API: `mixRatio` (0 = A, 1 = B), `setUseTexture(bool)`,
`tMixTexture` (mask), `threshold`, `setTransition(value)`.

## Mask wipe (how it works, from the pass's GLSL)
```
float r = mixRatio * (1.0 + threshold * 2.0) - threshold;
```
The mask texel is remapped against `mixRatio ± threshold` → a threshold-based
wipe instead of a plain crossfade. Supply a grayscale transition texture
(noise, brush, logo silhouette) via `tMixTexture`.

## Driving it
```js
// the pass does NOT ease — tween mixRatio yourself
const start = performance.now();
function tick(now) {
  const p = Math.min((now - start) / 900, 1);
  pass.setTransition(p * p * (3 - 2 * p));   // smoothstep
  composer.render();
  if (p < 1) requestAnimationFrame(tick);
}
```
Or hook it to route changes / scroll progress.

## Cost & limits
- **Both scenes render every frame** during the transition → ~2× cost. Keep it
  short; consider rendering B lazily once.
- No built-in easing, no cancellation — you own the timing.
- Under R3F `frameloop="demand"`, `invalidate()` on every driven frame.

## Don't
- Expect easing out of the box (drive `mixRatio`).
- Leave both scenes fully interactive/lit during the blend if they're expensive
  — simplify materials first.
