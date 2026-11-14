# Recipe: frame-driven-r3f-loop

**Intent:** run animation logic at the right time in react-three-fiber without
jank or freezes.
**Frameworks:** react-three-fiber
**Confidence:** DIRECTLY_INSPECTED —
`04-3d-webgl/react-three-fiber/packages/fiber/src/core/loop.ts` +
`packages/eslint-plugin/src/rules/no-new-in-loop.ts`.

## The contract
```tsx
useFrame((state, delta) => {
  // state.clock, state.gl, state.camera, state.size
  // delta = seconds since last frame → ALWAYS scale motion by it
}, priority /* optional; >0 = manual render */);
```

## frameloop modes (observed)
| Mode | Behavior | Use |
|---|---|---|
| `always` | continuous rAF | always-on animation |
| `demand` | renders only after `invalidate()` | mostly-static scenes |
| `never` | you call `advance()` | external clock/testing |

```tsx
<Canvas frameloop="demand"> … </Canvas>
// anything that changes per frame MUST request a frame:
useFrame(() => invalidate());
// or imperatively: invalidate();
```
**Classic bug:** `frameloop="demand"` + an animated value that never
`invalidate()`s → scene silently freezes.

## Frame-rate independence (the shared root cause)
```tsx
// wrong — feels different at 60 vs 144 Hz
mesh.position.x += 0.05;
mesh.position.x += speed * delta;            // ok for integration

const k = 1 - Math.exp(-lambda * delta);     // best for exponential approach
current.lerp(target, k);
```
Same principle three.js documents for `OrbitControls.update()` damping.

## No allocation in the loop (lint-enforced)
R3F ships `eslint-plugin` rules `no-new-in-loop` / `no-clone-in-loop` that flag
`new` and `.clone()` inside loops. Follow them by hand even without the plugin:
```tsx
const tmp = React.useRef<THREE.Vector3>(null!);   // allocate once
useFrame((_, delta) => {
  tmp.current.set(0, 0, 0);                       // mutate, don't recreate
  // ❌ new THREE.Vector3() / vec.clone() per frame
});
```
Same rule for textures, geometries, materials, noise generators.

## Subscriber ordering
Multiple `useFrame`s run in registration/priority order. Update the camera
**before** logic that reads it (or use `priority` to enforce order).

## Don't
- Allocate per frame.
- Use `state.clock.elapsedTime`-based *rate* where you meant per-frame
  *integration* (they behave differently under frame drops).
- Forget `invalidate()` under `demand`.
