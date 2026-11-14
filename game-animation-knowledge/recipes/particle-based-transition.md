# Recipe: particle-based-transition

**Intent:** reveal/despawn/impact via particles or a trailing ribbon rather
than a material shader.
**Frameworks:** react-three-fiber / drei (primary) · three.js
**Confidence:** PARTIALLY_INSPECTED — drei `Trail` API read at
`04-3d-webgl/drei/src/core/Trail.tsx`; full buffer internals not read.

## Use when
Projectiles, cursor/camera streaks, "materialize" effects, speed emphasis.
## Avoid when
A static dissolve reads the same and is cheaper → `shader-dissolve.md`.

## A) Trail ribbon (drei)
```tsx
import { Trail } from '@react-three/drei';

<Trail width={0.6} length={6} color="#8af" attenuation={(w) => w * 0.5}
       decay={1.5} stride={3} interval={16} target={movingRef}>
  <mesh ref={movingRef}>…</mesh>
</Trail>
```
Observed props: `width`, `length`, `decay`, `stride`, `interval`
(sampling throttle), `attenuation` (width taper), `target`, `color`.
- `interval`/`stride` are the **performance levers** — full-rate history is
  geometry churn per frame; keep `length` small.

## B) Points/particles (foundation)
```tsx
// preallocate positions; mutate only (no new in the loop)
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
// per frame: write into the existing array, then geo.attributes.position.needsUpdate = true
```

## C) Shader particle transition (compose with `shader-dissolve.md`)
Scatter particles using the same noise/threshold field so dissolve and
particle burst share one `progress` value — one tween drives both.

## Timing
- Reveal: particles converge toward the surface as `progress` 1 → 0.
- Despawn: particles disperse outward as `progress` 0 → 1.
- Ease with `easeOutCubic` (disperse) / `easeInCubic` (converge).

## Performance
- Cap particle count; one `Points` draw beats N meshes.
- Never allocate geometry/positions per frame
  (`frame-driven-r3f-loop.md` §3, R3F lint rules).
- Throttle trail sampling via `interval` before shrinking visual quality.

## Don't
- Recreate `BufferGeometry` when reusing it works.
- Claim `DIRECTLY_INSPECTED` for internals you haven't read — the Trail **API**
  is inspected; the history-buffer logic is not yet.
