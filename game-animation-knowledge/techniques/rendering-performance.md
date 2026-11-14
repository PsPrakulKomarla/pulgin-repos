# rendering-performance

The frame loop contract and the allocation rules — read directly from
react-three-fiber source.

---

## 1. R3F frame loop (`loop.ts`)

- **Source file:**
  `04-3d-webgl/react-three-fiber/packages/fiber/src/core/loop.ts`
- **Observed API / behavior:**
  - `flushGlobalEffects(type, delta)` — runs pre/post frame effect callbacks.
  - `advance(timestamp, runGlobalEffects, state, frame)` — steps one frame
    explicitly (used by `frameloop="never"` / manual driving).
  - `invalidate(state?)` — requests the next frame under `frameloop="demand"`.
  - A single `requestAnimationFrame` chain drives all stores; each subscriber
    (`useFrame`) receives `(state, delta)` where `delta` comes from the
    clock.
  - `frameloop` modes observed: `always` (continuous rAF) · `demand` (renders
    only after `invalidate()` / interaction) · `never` (you call `advance()`).
- **Why it matters for animation:**
  - Always animate from the provided `delta` (see
    `physics-and-motion.md` → frame-rate independence).
  - Under `demand`, any animation that changes every frame must `invalidate()`
    itself or the scene freezes — a classic "my animation stopped" bug.
- **Confidence:** DIRECTLY_INSPECTED (function names and behavior read).

---

## 2. `useFrame` contract

- `useFrame((state, delta) => {...}, priority?)` — `priority > 0` switches to
  manual render order (you must call `gl.render` yourself).
- Receives `state.clock`, `state.gl`, `state.camera`, `state.size`, etc.
- Runs for every registered subscriber each frame, in registration/priority
  order — camera update should run before any logic that reads the camera.
- **Confidence:** DIRECTLY_INSPECTED.

---

## 3. No allocation inside the loop (lint-enforced)

- **Source file:**
  `04-3d-webgl/react-three-fiber/packages/eslint-plugin/src/rules/no-new-in-loop.ts`
  (sibling rule `no-clone-in-loop.ts`).
- **Observed rule:** flags `new` expressions and `.clone()` calls inside loops —
  forces preallocation/`set()`-style mutation instead of per-frame garbage.
- **Rule of thumb this encodes:**
  - Reuse `Vector3`/`Quaternion` scratch objects (module-level or `useState`).
  - `.copy()`/`.set()` instead of `.clone()`/`new Vector3()`.
  - Create noise generators, geometries, materials once — never in `useFrame`.
- **Confidence:** DIRECTLY_INSPECTED (rule source located and read).

---

## 4. Cost tiers observed across sources

| Motion type | Cost | Where |
|---|---|---|
| Vertex-shader procedural (wind/water) | GPU only, O(1)/vertex | `environmental-animation.md` |
| Per-frame lerp/damp (camera, follow) | negligible CPU | `camera-systems.md` |
| Full `mixer.update()` on skinned mesh | scales with tracks | `character-animation.md` |
| Dual-scene render (transition) | 2× draw | `cinematic-sequencing.md` |
| Trail geometry churn | throttled by `interval` | `cinematic-sequencing.md` |
| Physics step (rapier/ammo WASM) | variable, keep bodies asleep | `physics-and-motion.md` |

**Confidence:** synthesis of DIRECTLY_INSPECTED + PARTIALLY_INSPECTED entries
(cited per-row in their own technique files).

---

## 5. GPU/CPU Timestamp Query and RenderStats Profiling (Three.js WebGPU / WebGL)

- **Technique:** Per-pass and per-object CPU/GPU time measurement via `TimestampQuery` to profile rendering bottlenecks and frame drops.
- **Source project:** 3d.city (`lo-th/3d.city`, verified from `michelpereira/awesome-open-source-games` catalogue, commit `60fc6de2451ac6cf4df211a7cdae6c55c97e73c7`)
- **Source file:** `external-games/3d.city/src/jsm/inspector/RendererInspector.js`
- **Implementation:** `ObjectStats`, `RenderStats`, `ComputeStats`, `TimestampQuery`, `resolveTimestamp()`
- **Source-Confirmed Behavior:**
  - **CPU profiling:** Synchronous via `performance.now()` deltas wrapped around compute nodes (`currentCompute.cpu = performance.now() - currentCompute.timestamp`) and render calls (`currentRender.cpu = performance.now() - currentRender.timestamp`). Works universally across all environments.
  - **GPU profiling:** Asynchronous resolution via `await renderer.resolveTimestampsAsync(TimestampQuery.COMPUTE)` and `await renderer.resolveTimestampsAsync(TimestampQuery.RENDER)`. Frame timestamps are read from `renderer.backend.getTimestamp(stats.uid)`.
  - **Graceful Fallback:** When hardware/browser timestamp queries are unavailable, `RendererInspector.js` lines 222–226 explicitly branch:
    ```javascript
    if (renderer.backend.hasTimestamp(stats.uid)) {
        stats.gpu = renderer.backend.getTimestamp(stats.uid);
    } else {
        stats.gpu = 0;
        stats.gpuNotAvailable = true;
    }
    ```
    This ensures profiling continues without crashing, falling back to CPU measurement and frame delta times.
- **Browser & Hardware Prerequisites (Assumption vs Fact):**
  - *Fact:* WebGPU requires the device feature `'timestamp-query'`.
  - *Assumption/Constraint:* Standard browser releases disable WebGPU timestamps by default for Spectre side-channel mitigation unless launched with developer flags (e.g. `--enable-webgpu-developer-features`).
- **Confidence:** DIRECTLY_INSPECTED (source implementation and fallback branch verified).
