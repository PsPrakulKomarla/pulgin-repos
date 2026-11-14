# camera-systems

Techniques for camera control, follow, damping, shake, and path motion.
All entries cite a locally cloned, inspectable source file.

---

## 1. Orbital camera with damping / inertia

- **Technique:** smooth orbital camera that decelerates after input stops.
- **Source project:** three.js (`mrdoob/three.js`)
- **Source file:** `04-3d-webgl/threejs/examples/jsm/controls/OrbitControls.js`
- **Implementation:** class `OrbitControls`
- **Observed behavior:** camera state is updated from spherical coordinates;
  when `enableDamping` is on, each `update()` moves the current angle toward the
  target by a fixed fraction (`dampingFactor`), producing inertia instead of
  snapping. Doc comment states damping "requires that you call `update()` in
  your animation loop."
- **Important parameters:**
  - `enableDamping` (default `false`) — must be enabled for inertia.
  - `dampingFactor` (default `0.05`) — fraction closed per update; smaller = floatier.
  - `rotateSpeed` / `zoomSpeed` / `panSpeed` (defaults `1.0`)
  - `minDistance` (0), `maxDistance` (`Infinity`)
  - `autoRotateSpeed` (default `2.0`)
- **Timing/interpolation:** per-frame exponential approach, not tweened.
  Frame-rate dependent unless `update(deltaTime)` is passed a delta.
- **Dependencies:** three.js core.
- **Engine requirement:** call `update()` every frame while damping is on.
- **Performance:** trivial (a few `lerp`-style ops per frame).
- **Potential adaptation:** R3F `<OrbitControls enableDamping dampingFactor={0.05} />`
  (drei wraps this); or a plain `Vector3.lerp`/`Slerp` follow camera.
- **Translation requirements:** keep `update()` in the frame loop; convert
  left/pointer input to spherical deltas if replacing the control scheme.
- **Limitations:** OrbitControls is orbit-locked — it cannot do free 6-DoF
  follow. Use `damp`-style lerp for a follow rig instead.
- **Confidence:** DIRECTLY_INSPECTED (params and doc comments read).

---

## 2. Camera follow with exponential damping

- **Technique:** camera trails a moving target and settles smoothly.
- **Source project:** three.js — damping core; follow application is an adaptation.
- **Source file:** `04-3d-webgl/threejs/examples/jsm/controls/OrbitControls.js`
  (damping math), `src/math/MathUtils.js` (`damp`/`lerp` helpers).
- **Observed behavior:** damping closes a fixed fraction of remaining error per
  frame (`current += (target - current) * factor`), which is frame-rate sensitive
  unless scaled by `1 - exp(-lambda * dt)`.
- **Important parameters:** damping factor, target position, max follow distance.
- **Potential adaptation:** R3F `useFrame` follow rig; or use drei
  `CameraControls` / `MotionPathControls` for curve-bound follow.
- **Translation requirements:** move the whole rig (yaw pivot + arm) rather than
  the camera directly to avoid roll buildup; scale the lerp by `delta` for
  frame-rate independence.
- **Confidence:** DIRECTLY_INSPECTED (damping core) / ADAPTATION (follow rig).
- **See also:** `recipes/cinematic-camera-follow.md`.

---

## 3. Camera shake via simplex noise

- **Technique:** procedural, non-repeating camera shake.
- **Source project:** drei (`pmndrs/drei`)
- **Source file:** `04-3d-webgl/drei/src/core/CameraShake.tsx`
- **Implementation:** `CameraShake` + `ShakeController`
- **Observed behavior:** three independent `SimplexNoise` generators (from
  `three-stdlib`) sample at `elapsedTime * frequency` per axis, producing yaw,
  pitch, roll offsets scaled by `maxYaw/maxPitch/maxRoll`, with a `decay`
  envelope so a triggered shake fades out. Driven inside `useFrame`.
- **Important parameters:**
  - `maxYaw`, `maxPitch`, `maxRoll` — amplitude per axis.
  - `yawFrequency`, `pitchFrequency`, `rollFrequency` (defaults `0.1`) — noise rate.
  - `decay` — fade envelope.
  - `noiseSeed` / `roughness` variants where present.
- **Timing:** continuous noise sampling in the frame loop; decay envelope is
  time-based, so it is frame-rate independent if driven by `delta`.
- **Dependencies:** `@react-three/fiber` (`useFrame`, `useThree`), `three-stdlib` (`SimplexNoise`).
- **Potential adaptation:** any web camera; also works for HUD/screen-shake by
  applying the same noise offsets to a DOM wrapper transform.
- **Translation requirements:** replace `state.clock.elapsedTime` with your own
  clock; keep one noise object per axis (created via `useState` to avoid
  per-frame allocation).
- **Limitations:** noise-based shake reads as "rumble", not directional impact —
  for impacts add a decaying impulse on top.
- **Confidence:** DIRECTLY_INSPECTED (params and useFrame body read).

---

## 4. Camera along a curve (motion path) with damped offset

- **Technique:** camera moves along a `THREE.Curve`, damped toward a goal offset.
- **Source project:** drei
- **Source file:** `04-3d-webgl/drei/src/core/MotionPathControls.tsx`
- **Implementation:** `MotionPathControls`, `useMotion`
- **Observed behavior:** accepts an array of `THREE.Curve<Vector3>`, combines
  them into a `CurvePath`, tracks a mutable `offset` goal (may exceed `[0,1]`),
  and a normalized damped current position that advances each frame with a
  damping factor (default `0.1`).
- **Important parameters:** `curves`, `offset`, `dampingFactor` (default `0.1`),
  `smooth` (default false).
- **Potential adaptation:** cinematic product reveals, scroll-driven camera
  paths, spline "flythrough" on a landing page.
- **Translation requirements:** supply your own `CatmullRomCurve3`/`CubicBezierCurve3`;
  combine with `getPointAt(t)` + `lookAt` for orientation.
- **Confidence:** DIRECTLY_INSPECTED (props and motion state read).

---

## 5. Control family (reference)

`04-3d-webgl/threejs/examples/jsm/controls/` also contains `FlyControls`,
`FirstPersonControls`, `PointerLockControls`, `TrackballControls`,
`ArcballControls`, `MapControls`, `TransformControls`, `DragControls` — each a
separate camera scheme with its own speed/damping params. Pick by interaction
model, not by aesthetic.

**Confidence:** PARTIALLY_INSPECTED (directory inventoried; params of OrbitControls read).

---

## 6. Deadzone camera follow with parallax event dispatch (ECS / 2.5D)

- **Technique:** Player-tracking horizontal camera with right boundary deadzone triggering parallax events, coupled with Y-sorting depth translation.
- **Source project:** Punchy (`fishfolk/punchy`, verified from `bobeff/open-source-games` catalogue)
- **Source file:** `external-games/punchy/src/camera.rs`
- **Implementation:** `camera_follow_player`, `y_sort`, `YSort`
- **Observed behavior:** In `camera_follow_player`, computes horizontal offset `max_player_x - camera.translation.x - game_meta.camera_move_right_boundary`. When positive, dispatches a `ParallaxMoveEvent` with `camera_move_speed: max_player_x_diff * consts::CAMERA_SPEED`. `y_sort` adjusts sprite depth via `transform.translation.z = ysort.0 - transform.translation.y`.
- **Important parameters:** `camera_move_right_boundary`, `CAMERA_SPEED`.
- **Potential adaptation:** 2.5D web canvas, PixiJS, or R3F orthographic/perspective camera setups where layers scroll at fractional rates based on player boundary transgression.
- **Confidence:** DIRECTLY_INSPECTED (source file read in local shallow clone).
