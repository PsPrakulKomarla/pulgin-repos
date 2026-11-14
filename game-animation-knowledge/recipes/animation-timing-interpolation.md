# Recipe: animation-timing-interpolation

**Intent:** choose the right interpolation/loop semantics for keyframed motion.
**Frameworks:** three.js core · any JS animation system
**Confidence:** DIRECTLY_INSPECTED —
`04-3d-webgl/threejs/src/math/interpolants/` (5 interpolant classes) +
`src/animation/AnimationAction.js` / `AnimationClip.js`.

## The library of choices (observed)
| Interpolator | File | Use for |
|---|---|---|
| `LinearInterpolant` | `LinearInterpolant.js` | position/scale — straight-line |
| `CubicInterpolant` | `CubicInterpolant.js` | smooth paths, Catmull-Rom tangents |
| `QuaternionLinearInterpolant` | `QuaternionLinearInterpolant.js` | rotations — slerp, never shears |
| `DiscreteInterpolant` | `DiscreteInterpolant.js` | steps/booleans — holds until next key |
| `BezierInterpolant` | `BezierInterpolant.js` | explicit handles (UI curves) |

**The key lesson:** rotations must use quaternion interpolation; linear
component-wise rotation causes gimbal shearing. Non-negotiable on the web too.

## Clip timing (observed in `AnimationClip`)
- `constructor(name, duration = -1, tracks, blendMode)` — negative duration ⇒
  auto-derive from keyframes via `resetDuration()` (= longest track's span).
- Ending policies imported by the action layer: `ZeroCurvatureEnding`,
  `ZeroSlopeEnding`, `WrapAroundEnding` — govern what happens at clip ends and
  loops (flat tangent vs matching velocity vs seamless wrap).

## Loop semantics (observed in `AnimationAction`)
```js
action.setLoop(THREE.LoopRepeat, Infinity);  // default
action.setLoop(THREE.LoopOnce, 1);           // one-shot
action.setLoop(THREE.LoopPingPong, Infinity);// forward/reverse, no hard pop
action.clampWhenFinished = true;             // hold final pose (with LoopOnce)
action.timeScale = 0.5;                      // slow-mo
action.paused = true;                        // freeze in place
```

## If you're NOT using three.js (ADAPTATION)
- Encode easing by **key spacing**, or use the project's existing tween lib
  (check `package.json` first — GSAP / Motion may already be there).
- For a looping idle: ensure first/last keys match **position and velocity**
  (`WrapAroundEnding` logic) or it will hitch at the seam.

## Don't
- Linear-interpolate quaternions/Euler rotations for large angles.
- Ignore `duration = -1` auto-derivation when editing tracks — re-run
  `resetDuration()` after removing keys.
