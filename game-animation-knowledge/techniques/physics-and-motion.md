# physics-and-motion

Spring-like feedback, float/bob, momentum, physics adapters, and frame-rate
independence — the motion patterns beyond pure keyframes.

---

## 1. Idle float / bob motion (drei `Float`)

- **Technique:** continuous hovering bob for props/UI panels, driven by trig.
- **Source file:** `04-3d-webgl/drei/src/core/Float.tsx`
- **Implementation:** `Float` (wraps children in a group).
- **Observed behavior:** inside `useFrame`, `clock.elapsedTime` feeds
  `Math.sin`/`Math.cos` at a base rate scaled by `speed`; the resulting offsets
  are passed through `MathUtils.mapLinear` into a `floatingRange` and applied
  to the group position, with rotation applied at `rotationIntensity`.
- **Important parameters:**
  - `speed` (default `1`) — temporal frequency.
  - `rotationIntensity` (default `1`) — how much it tilts.
  - `floatIntensity` (default `1`) — vertical amplitude.
  - `floatingRange` (default `[-0.1, 0.1]`) — min/max Y offset.
- **Honest label:** this is *trigonometric bob*, **not a spring** — no velocity,
  no damping, no rest state. It never settles because it never leaves rest.
- **Dependencies:** `@react-three/fiber` only (`useFrame`, group).
- **Potential adaptation:** DOM equivalent is a CSS `animation` with
  `sin`-shaped keyframes, or `requestAnimationFrame` + `transform: translateY`.
- **Limitations:** interaction does not affect it (pressing it won't push it
  down); for that use a real spring (recipe `spring-ui-feedback`).
- **Confidence:** DIRECTLY_INSPECTED (params + useFrame body read).

---

## 2. Physics adapter pattern (three.js `examples/jsm/physics/`)

- **Technique:** swap rigid-body engines behind one minimal interface.
- **Source file:** `04-3d-webgl/threejs/examples/jsm/physics/RapierPhysics.js`
  (also `AmmoPhysics.js`, `JoltPhysics.js` in the same directory).
- **Observed shape:** each `XxxPhysics()` factory returns an object exposing at
  least `step()` (advance the world) and a sync path that writes body transforms
  back onto the three.js objects (`RapierPhysics` exposes `setMesh`/body handles
  and reads them each frame).
- **Usage:** create world → register colliders/meshes → `physics.step()` before
  rendering each frame → meshes follow bodies.
- **Engine requirement:** real physics must be stepped with a **fixed**
  accumulator delta, not a variable render delta, or restitution/contacts jitter.
- **Performance:** WASM (rapier/ammo) — keep active bodies few; sleep them.
- **Potential adaptation:** `@react-three/rapier` for R3F, or a hand-rolled
  fixed-step integrator for simple cases (recipe `momentum-based-movement`).
- **Confidence:** PARTIALLY_INSPECTED (file located and API skimmed; full body
  not read).

---

## 3. Momentum-based movement (adaptation grounded on R3F delta handling)

- **Technique:** accelerate a velocity vector, integrate by `delta`, damp when
  no input — gives weight/inertia without a physics engine.
- **Source of the delta contract:** `04-3d-webgl/react-three-fiber/packages/fiber/src/core/loop.ts`
  (each subscriber receives `(state, delta)`).
- **Pattern (this entry is an ADAPTATION, confidence = ADAPTATION):**
  `v += accel * delta; v *= dampFactor; pos += v * delta`.
- **Frame-rate independence:** always multiply by `delta`; never by a fixed
  per-frame constant (that is the classic bug the drei/three damping docs warn
  about when `update()` gets no delta).
- **When NOT to reach for a physics engine:** UI cards, camera rigs, parallax,
  cursor followers — a single damped integrator is cheaper and deterministic.
  Use rapier only when contacts/collisions matter.
- **Confidence:** ADAPTATION (delta contract directly inspected; integrator
  itself is a general pattern).

---

## 4. Frame-rate independence — the shared root cause

Every "feels right on my machine, wrong at 144 Hz" bug here reduces to one
rule observed across three.js damping and R3F's loop:

  - Use `dt` from the clock (`clock.getDelta()` / R3F's `delta`).
  - For exponential approach use `factor = 1 - Math.exp(-lambda * dt)`
    (equivalent of three.js `MathUtils.damp`), **not** a raw `k * dt`.
  - Never allocate in the loop (see `rendering-performance.md`).

**Confidence:** DIRECTLY_INSPECTED (both the three.js docs text and the R3F
loop source were read).
