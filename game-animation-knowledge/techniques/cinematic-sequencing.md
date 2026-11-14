# cinematic-sequencing

Choreographed motion: trails, scene transitions, scroll-driven sequences.

---

## 1. Motion trail with decay

- **Technique:** ribbon that follows a moving object and fades along its
  history — speed/streak emphasis for projectiles, cursors, camera whips.
- **Source file:** `04-3d-webgl/drei/src/core/Trail.tsx`
- **Implementation:** `Trail` + `useTrail`
- **Observed shape:** keeps a ring buffer of past positions sampled on a
  `stride`/`interval` cadence, meshes them into a tapered strip whose opacity/
  width falls off by `decay` and `attenuation`.
- **Important parameters:** `width`, `length` (world extent), `decay`,
  `stride`, `interval` (sampling throttle), `attenuation` (width taper),
  `target` (followed object), `color`/`material`.
- **Performance:** sample throttling (`interval`) is the lever — full-rate
  history is O(n) geometry churn; keep `length` small.
- **Adaptation:** works in R3F as-is; a DOM version would be a canvas trail —
  a separate, weaker technique (label ADAPTATION if written up).
- **Confidence:** PARTIALLY_INSPECTED (props/API read; internal buffer logic
  not fully read).

---

## 2. Scene-to-scene transition

- **Technique:** render two scenes and cross-blend with a mask — cut-free
  camera travel between "rooms" or product states.
- **Source file:** `04-3d-webgl/threejs/examples/jsm/postprocessing/RenderTransitionPass.js`
- **Observed behavior:**
  - `constructor(sceneA, cameraA, sceneB, cameraB)` — owns both scenes.
  - `render()` draws `sceneA`→`renderTargetA`, `sceneB`→`renderTargetB`,
    then a fullscreen quad blends `tDiffuse1`/`tDiffuse2`.
  - `mixRatio` uniform (0 = A, 1 = B); optional `tMixTexture` mask with
    `threshold` — GLSL: `float r = mixRatio * (1.0 + threshold*2.0) - threshold`
    remaps the blend against the mask texel → threshold-based wipe.
- **Important parameters:** `mixRatio`, `threshold`, `tMixTexture`, `setTransition()`.
- **Potential adaptation:** page/route transition on a 3D site (A = current
  view, B = next), or "explode/reassemble" product inspection transitions.
- **Limitations:** both scenes render every frame during the transition
  (2× cost) — keep it short; there is no built-in easing (drive `mixRatio`
  with a tween).
- **Confidence:** DIRECTLY_INSPECTED (constructor, setters, `render()`, and
  the blend GLSL read).

---

## 3. Scroll-driven camera / reveal

- **Technique:** map scroll progress to camera or reveal state.
- **Source file:** `04-3d-webgl/drei/src/web/ScrollControls.tsx`
  (`ScrollControls`, `useScroll`; siblings: `useSelect`, `useSnapshot`).
- **Observed shape:** provides a normalized `0..1` scroll offset + page-length
  contexts, consumed inside `useFrame` — the bridge between DOM scroll and
  scene animation.
- **Potential adaptation:** combine with `MotionPathControls.offset` (camera on
  a spline) or with `progress`-driven shaders (dissolve/wipe) for scroll-told
  product stories.
- **Confidence:** PARTIALLY_INSPECTED (file located; API skimmed).

---

## 4. Cinematic sequencer (reference, not extracted)

`04-3d-webgl/threejs/examples/jsm/animation/` contains `AnimationPlayer`,
`AnimationObjectGroup`, `CCDIKSolver`, `MMDAnimationMaker`,
`SkeletonUtils`, `WheelAnimationLoader` — grouping/solver utilities around the
mixer. Inventory only; not yet read in depth.

**Confidence:** PARTIALLY_INSPECTED (directory inventoried).
