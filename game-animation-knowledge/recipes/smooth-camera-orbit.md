# Recipe: smooth-camera-orbit

**Intent:** orbital camera that coasts to a stop instead of snapping.
**Frameworks:** three.js · react-three-fiber · drei
**Confidence:** DIRECTLY_INSPECTED — adapted from
`04-3d-webgl/threejs/examples/jsm/controls/OrbitControls.js` (`enableDamping`,
`dampingFactor`, mandatory `update()`).

## Use when
Product turntables, scene exploration, inspect-a-model UIs.
## Avoid when
You need free 6-DoF follow or scripted paths → `cinematic-camera-follow`.

## drei / R3F (fastest)
```tsx
<OrbitControls enableDamping dampingFactor={0.05}
                minDistance={2} maxDistance={20} makeDefault />
```
`enableDamping` requires the controls' `update()` to run — drei does this
internally each frame when `makeDefault`/`enabled`. Verify in your drei version.

## three.js (manual)
```js
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;   // default false
controls.dampingFactor = 0.05;   // smaller = floatier
controls.rotateSpeed = 0.8;
controls.minDistance = 2;
controls.maxDistance = 20;
controls.autoRotateSpeed = 2.0;  // optional idle spin

// REQUIRED every frame while damping is on
function animate() {
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
```

## Tuning
- `dampingFactor` 0.02 = heavy/truck-like · 0.05 = default · 0.15 = snappy.
- Add `controls.autoRotate = true` for idle turntables.
- For true frame-rate independence at very high fps, pass
  `controls.update(delta)` (newer three.js accepts delta) or accept the small
  variance.

## Don't
- Leave damping on but forget `update()` → camera feels dead after input.
- Set `dampingFactor` ≥ 1 → damping does nothing (snaps).
