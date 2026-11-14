# Recipe: cinematic-camera-follow

**Intent:** camera trails a target (or rides a spline) and settles smoothly.
**Frameworks:** three.js · react-three-fiber · drei
**Confidence:** DIRECTLY_INSPECTED (damping core + drei MotionPath) /
ADAPTATION (follow rig application).

## Use when
Follow-cam behind a character/vehicle, cinematic flythrough, "camera travels to
the next product" storytelling.

## A) Damped follow rig (general — ADAPTATION of the damped-delta contract)
```tsx
// R3F — preallocate, never `new` in the loop (see rendering-performance.md §3)
const desired = React.useRef<THREE.Vector3>(null!);
// ...
useFrame((_, delta) => {
  desired.current.copy(target.position).add(offset);
  // frame-rate independent exponential approach
  const k = 1 - Math.exp(-8 * delta);
  camera.position.lerp(desired.current, k);
  lookTarget.lerp(target.position, k);
  camera.lookAt(lookTarget);
});
```
Source contract: R3F `useFrame((state, delta) => …)` —
`04-3d-webgl/react-three-fiber/packages/fiber/src/core/loop.ts`.
Same principle as three.js `OrbitControls` damping, which the docs state must
be updated per frame.

**Rig note:** move a yaw-pivot group + arm distance rather than the camera's
world position directly if the target rotates — avoids roll buildup.

## B) Camera on a curve (drei — DIRECTLY_INSPECTED)
`04-3d-webgl/drei/src/core/MotionPathControls.tsx`
```tsx
<MotionPathControls
  curves={[new THREE.CatmullRomCurve3(points)]}
  dampingFactor={0.1}   // default
  offset={0}            // goal 0..1, mutable; may exceed range
  smooth
/>
```
Observed: combines `curves` into a `CurvePath`, tracks a mutable goal `offset`
and a damped current position advanced per frame. Drive `offset` from scroll,
time, or UI.

## Tuning
- `k`/`dampingFactor` 0.5 (very tight) → 8 (snappy) → 0.05 (dreamy).
- Keep the look target on a **separate, slower lerp** than position for
  anticipatory framing.

## Don't
- Lerp with a raw `0.1` per frame without `delta` → framerate-dependent feel.
- Allocate `new THREE.Vector3()` per frame in `useFrame`.
