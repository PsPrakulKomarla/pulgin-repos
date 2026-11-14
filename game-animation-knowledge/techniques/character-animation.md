# character-animation

State machines, blending, timing, and interpolation as implemented in three.js
animation core. Directly reusable from JS/TS and React.

---

## 1. Animation mixer / action model

- **Technique:** mixer drives clips; an `AnimationAction` is one playing instance.
- **Source project:** three.js
- **Source files:**
  - `04-3d-webgl/threejs/src/animation/AnimationMixer.js`
  - `04-3d-webgl/threejs/src/animation/AnimationAction.js`
  - `04-3d-webgl/threejs/src/animation/AnimationClip.js`
  - `04-3d-webgl/threejs/src/animation/PropertyBinding.js`
- **Observed behavior:** `AnimationMixer` holds a root object and clock; each
  `AnimationAction` wraps a clip and exposes playback state.
  `AnimationClip.duration` is auto-derived from keyframes when `< 0`
  (`resetDuration()` = duration of the longest track).
- **Important parameters on `AnimationAction`:**
  - `loop` — `LoopRepeat` (default) | `LoopOnce` | `LoopPingPong`.
  - `timeScale` (default `1`) — playback rate; `0` = frozen.
  - `paused` (default `false`).
  - `clampWhenFinished` (default `false`) — hold last frame when done.
  - `repetitions` — ignored when `loop = LoopOnce`.
  - `blendMode` — `NormalAnimationBlendMode` | `AdditiveAnimationBlendMode`.
- **Confidence:** DIRECTLY_INSPECTED (properties and doc comments read).

---

## 2. State transitions via crossfade

- **Technique:** blend between two animation states over a duration instead of
  snapping — the core of a character "state machine".
- **Source file:** `04-3d-webgl/threejs/src/animation/AnimationAction.js`
- **Observed API:** `crossFadeFrom(fadeOutAction, duration, warp)`,
  `crossFadeTo(fadeInAction, duration, warp)`,
  `fadeIn(duration)`, `fadeOut(duration)`, `setDuration(duration)`.
- **How it works:** the outgoing action's weight ramps down while the incoming
  ramps up over the same `duration`; `warp` additionally time-scales both so
  playback speeds converge while blending (avoids foot-slide during the blend).
- **Important parameters:** `duration` (seconds), `warp` (bool).
- **Usage shape (a state machine):**
  `idle.crossFadeTo(walk, 0.4)` when speed crosses a threshold; then
  `walk.crossFadeTo(run, 0.25)` at a higher threshold. Crossfades are
  symmetric and can be initiated from either side.
- **Dependencies:** a mixer + at least two actions on the same skeleton/root.
- **Engine requirement:** weights must be updated each frame via `mixer.update(delta)`.
- **Performance:** proportional to number of simultaneously-weighted tracks.
- **Potential adaptation:** R3F `useFrame` → `mixer.update(delta)`; or a
  hand-rolled weight lerp for non-skeletal props/UI (see recipe).
- **Translation requirements:** in R3F, load with `useGLTF` + `useAnimations`;
  keep one mixer per model; drive transitions from your own state enum.
- **Limitations:** three.js has no built-in transition graph — you own the state
  logic; crossfades are pairwise (blending 3+ states needs manual weights).
- **Confidence:** DIRECTLY_INSPECTED (crossfade/fade methods present on class).

---

## 3. Keyframe interpolation family

- **Technique:** separate interpolation strategies selected per track type.
- **Source project:** three.js
- **Source files:**
  - `04-3d-webgl/threejs/src/math/Interpolant.js` (base)
  - `04-3d-webgl/threejs/src/math/interpolants/LinearInterpolant.js`
  - `04-3d-webgl/threejs/src/math/interpolants/CubicInterpolant.js`
  - `04-3d-webgl/threejs/src/math/interpolants/QuaternionLinearInterpolant.js`
  - `04-3d-webgl/threejs/src/math/interpolants/BezierInterpolant.js`
  - `04-3d-webgl/threejs/src/math/interpolants/DiscreteInterpolant.js`
- **Observed behavior:**
  - `LinearInterpolant` — linear between adjacent keys (numbers/vectors).
  - `CubicInterpolant` — Catmull-Rom style smooth tangents (no overshoot guard).
  - `QuaternionLinearInterpolant` — normalized (slerp-like) rotation, so
    orientations never shear.
  - `DiscreteInterpolant` — holds a value until the next key (booleans/steps).
  - `BezierInterpolant` — explicit bezier handles.
- **Timing:** all sample by normalized time `t`; easing is expressed through key
  spacing + curve choice, not a separate tween library.
- **Constants observed in `AnimationAction`/`AnimationClip` imports:**
  `ZeroCurvatureEnding`, `ZeroSlopeEnding`, `WrapAroundEnding` — ending policies
  for looping/clamped clips.
- **Potential adaptation:** any JS timeline (hand-rolled or library); the
  quaternion-vs-linear distinction is the key transferable lesson.
- **Limitations:** no per-key easing functions (that's GSAP/Framer territory).
- **Confidence:** DIRECTLY_INSPECTED (file list + interpolant classes read).

---

## 4. Loop / completion semantics

Observed in `AnimationAction`:
- `LoopOnce` + `clampWhenFinished = true` → freeze on final pose (good for
  "death"/"landed" terminal states).
- `LoopPingPong` → forward/reverse, no hard reversal pop.
- `mixer.update(delta)` advances all actions; returned bindings indicate
  finished one-shots — the natural hook to fire the next state transition.

**Confidence:** DIRECTLY_INSPECTED (properties read).

---

## 5. Sprite sheet frame cycling with delta-driven timer & facing flip (Bevy ECS)

- **Technique:** Frame-indexed sprite sheet animation cycling controlled by timer delta ticks and facing direction reflections.
- **Source project:** Punchy (`fishfolk/punchy`, verified from `bobeff/open-source-games` catalogue)
- **Source file:** `external-games/punchy/src/animation.rs`
- **Implementation:** `Animation`, `Clip`, `Facing`, `animation_cycling`, `animation_flipping`
- **Observed behavior:** `Animation` struct tracks a `HashMap<String, Clip>`, `current_frame`, and a `bevy::time::Timer`. In `animation_cycling`, ticks `animation.timer.tick(time.delta())`. When `timer.finished()`, frame index increments or resets when `is_last_frame()` is reached, toggling `played_once`. `Facing::Left` / `Facing::Right` flips horizontal sprite scale.
- **Important parameters:** `fps`, `Range<usize>` frame indices, `TimerMode::Repeating` vs `TimerMode::Once`, `Facing`.
- **Potential adaptation:** 2D canvas, PixiJS, WebGL sprite batching, or HTML5 sprite sheet component in React/Vue.
- **Confidence:** DIRECTLY_INSPECTED (source file read in local shallow clone).
