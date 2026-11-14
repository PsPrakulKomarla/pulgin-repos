# Recipe: camera-shake

**Intent:** non-repeating screen/camera shake (rumble, landing, hit feedback).
**Frameworks:** react-three-fiber / drei (primary) · vanilla three.js (port)
**Confidence:** DIRECTLY_INSPECTED —
`04-3d-webgl/drei/src/core/CameraShake.tsx`.

## Use when
Impacts, explosions, heavy landings, engine rumble, "woah" reveals.
## Avoid when
Subtle UI feedback (too heavy) — use a 2–6px DOM nudge instead.

## drei (direct reuse)
```tsx
import { CameraShake } from '@react-three/drei';

<CameraShake
  maxYaw={0.1}     // amplitude, radians
  maxPitch={0.1}
  maxRoll={0.05}
  yawFrequency={0.1}    // noise rate (default 0.1)
  pitchFrequency={0.1}
  rollFrequency={0.1}
  decay                  // envelope fades a triggered shake
/>
```
Observed internals: three `SimplexNoise` instances (from `three-stdlib`) sample
`elapsedTime * frequency` per axis; `max*` scales amplitude; `decay` envelopes
it. One noise object per axis, created once — not per frame.

## What these params actually do (from source)
| Param | Effect |
|---|---|
| `maxYaw/Pitch/Roll` | max rotation per axis (amplitude) |
| `*Frequency` | noise sampling rate — higher = faster jitter |
| `decay` | fade-out envelope for a one-shot hit |
| `roughness` (where exposed) | noise lacunarity/detail |

## Vanilla three.js port (ADAPTATION)
```js
const noise = new SimplexNoise(); // from three-stdlib
// in animate():
const t = clock.getElapsedTime();
camera.rotation.y = baseYaw + noise.noise(t * 0.1, 0)        * maxYaw;
camera.rotation.x = basePitch + noise.noise(0, t * 0.1)      * maxPitch;
camera.rotation.z = baseRoll + noise.noise(t * 0.1, 10)      * maxRoll;
```

## Tuning
- Impacts: high amplitude + `decay` for ~0.3 s.
- Engine rumble: low amplitude, low frequency, no decay.
- Add a decaying positional impulse on top of noise if the hit has a direction.

## Don't
- Create `new SimplexNoise()` per frame.
- Shake the camera's look-target independently — you'll get nauseating roll.
