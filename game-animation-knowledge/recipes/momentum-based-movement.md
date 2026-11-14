# Recipe: momentum-based-movement

**Intent:** weighty, accelerating/decelerating motion without a physics engine.
**Frameworks:** R3F · three.js · vanilla JS
**Confidence:** ADAPTATION — the frame-`delta` contract is DIRECTLY_INSPECTED
(R3F `loop.ts`), the integrator is a general pattern.

## Use when
Camera rigs, parallax, drag-to-pan surfaces, cursor followers, "heavy" UI
cards, inertia scroll.
## Avoid when
You need **collisions, restitution, stacking, constraints** → real physics
(recipe note below).

## Core integrator (frame-rate independent)
```tsx
const vel = React.useRef(new THREE.Vector3());
useFrame((_, delta) => {
  vel.current.addScaledVector(accel, delta);        // v += a·dt
  vel.current.multiplyScalar(Math.exp(-damp * delta)); // v *= e^(−λ·dt)
  obj.position.addScaledVector(vel.current, delta); // p += v·dt
});
```
- `Math.exp(-damp * delta)` damping is the frame-rate-independent form of the
  same exponential approach three.js damping docs describe (mandatory
  `update()` per frame) — never a raw `* 0.95` per frame.
- Without input, `accel = 0` → velocity bleeds off → coasting stop.

## Input → impulse
```tsx
// one-shot push (drag release, click)
vel.current.addScaledVector(dragDelta, 1 / deltaClamped);
```
Impulses change velocity; direct position sets kill momentum — pick one.

## When to step up to real physics
`04-3d-webgl/threejs/examples/jsm/physics/RapierPhysics.js` (also `Ammo`,
`Jolt` in the same dir) shows the adapter shape: create world → register
bodies → `step()` each frame → sync transforms back. Use `@react-three/rapier`
in R3F if it's already a dep.
- Step with a **fixed accumulator** delta, not the render delta.
- Keep bodies asleep; WASM physics for contacts only.

## Ladder
Damped integrator (this) → fixed-step integrator with collision → rapier/ammo.

## Don't
- Use a physics engine for non-contacting motion (slower, harder to tune).
- Integrate with a fixed per-frame constant (breaks at 144 Hz).
- Allocate vectors per frame (see `frame-driven-r3f-loop.md` §3).
