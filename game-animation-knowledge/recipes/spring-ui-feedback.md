# Recipe: spring-ui-feedback

**Intent:** tactile push/hover/settle feedback for UI and 3D props.
**Frameworks:** DOM/CSS · React Motion/Framer (if present) · R3F
**Confidence:** ADAPTATION — grounded on drei `Float` which is directly
inspected but is **not** a spring
(`04-3d-webgl/drei/src/core/Float.tsx`).

## Two different things — don't confuse them
| | What it is | Source |
|---|---|---|
| **Bob/float** | perpetual trigonometric hover, no rest state | drei `Float` (DIRECTLY_INSPECTED) |
| **Spring** | velocity + damping, settles at rest | this recipe (ADAPTATION) |

Use **bob** for idle ambience; **spring** for interaction feedback.

## A) Idle bob (drei, DIRECTLY_INSPECTED shape)
Observed in `Float`: `speed`, `rotationIntensity`, `floatIntensity`,
`floatingRange` (default `[-0.1, 0.1]`) — `sin`/`cos(clock.elapsedTime * speed)`
→ `mapLinear` into `floatingRange` → group transform.
```tsx
<Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.6}
       floatingRange={[-0.05, 0.05]}>
  <mesh>…</mesh>
</Float>
```

## B) Real spring (ADAPTATION — pick per ladder)
1. **CSS** (first rung that holds): `transition: transform .2s cubic-bezier(...)`
   or `@keyframes` with overshoot easing for hover press.
2. **Project already has Motion/Framer/GSAP** → use its spring (`type: "spring"` /
   `elastic`); never add a dependency if one exists.
3. **Hand-rolled spring** (no deps, R3F or vanilla):
```tsx
// critically-damped-ish spring, frame-rate independent
const v = React.useRef(0), x = React.useRef(0);
useFrame((_, delta) => {
  const target = pressed ? 0.92 : 1;
  const stiff = 180, damp = 16;
  const a = (target - x.current) * stiff - v.current * damp;
  v.current += a * delta;
  x.current += v.current * delta;
  mesh.scale.setScalar(x.current);
});
```
`tune:* stiff↑ = snappier · damp↑ = less oscillation. Under-damp for a playful
overshoot; critically damp to settle without bounce.`

## Ladder recap
Bob (idle) < CSS transition < existing tween lib < hand-rolled spring <
full physics engine (never for UI).

## Don't
- Call drei `Float` a spring — it has no velocity or rest state.
- Add a spring library for a one-off hover when CSS cubic-bezier does it.
- Run a physics engine for scale feedback.
