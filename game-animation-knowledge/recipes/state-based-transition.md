# Recipe: state-based-transition (animation crossfade)

**Intent:** blend between animation states (idle→walk→run) instead of snapping.
**Frameworks:** three.js · react-three-fiber (`useAnimations`) · vanilla JS
**Confidence:** DIRECTLY_INSPECTED —
`04-3d-webgl/threejs/src/animation/AnimationAction.js`
(`crossFadeFrom` / `crossFadeTo` / `fadeIn` / `fadeOut` / `setDuration`).

## Use when
Character locomotion states, pose morphs, any two-clips-or-more blend.
## Avoid when
One-shot prop motion → tween it; no skeleton involved → see
`animation-timing-interpolation`.

## three.js
```js
const mixer = new THREE.AnimationMixer(model);
const idle  = mixer.clipAction(gltf.animations.find(a => a.name === 'Idle'));
const walk  = mixer.clipAction(gltf.animations.find(a => a.name === 'Walk'));
const run   = mixer.clipAction(gltf.animations.find(a => a.name === 'Run'));

idle.play();                       // start state

// transitions (duration in seconds, symmetric from either side)
idle.crossFadeTo(walk, 0.4);       // idle → walk
walk.crossFadeTo(run,  0.25);      // walk  → run
run.crossFadeTo(walk,  0.3);       // run   → walk

// frame loop — mixer MUST be updated
mixer.update(delta);
```

## State machine driver (your logic owns it)
```js
function updateState(speed) {
  const next = speed > 4.5 ? 'run' : speed > 0.2 ? 'walk' : 'idle';
  if (next === current) return;
  ACTIONS[current].crossFadeTo(ACTIONS[next], CROSSFADE[next]);
  current = next;
}
```
three.js has **no** built-in transition graph — you own the enum + thresholds.

## R3F
```tsx
const { actions } = useAnimations(gltf.animations, ref);
const [state, setState] = useState('idle');
useFrame((_, delta) => mixerRef.current?.update(delta));
// actions.run.fadeIn(0.3); actions.idle.fadeOut(0.3);  // manual weights
```

## Params worth knowing (from source)
- `duration` — blend length (s).
- `warp` (arg on crossFade) — also time-scales both clips so playback speeds
  converge during the blend → kills foot-slide.
- `loop`: `LoopRepeat` | `LoopOnce` | `LoopPingPong`.
- `clampWhenFinished = true` + `LoopOnce` → freeze on final pose (death/land).
- `timeScale` — slow-mo (`0.5`) or fast-forward (`2`).

## Don't
- Play a new clip with `.play()` without fading the old → hard snap.
- Blend 3+ states automatically — three.js fades are pairwise; do manual
  weights if you need a blend space.
