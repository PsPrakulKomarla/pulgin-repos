/**
 * Knowledge Reuse Demonstration: Dual-Axis Smooth Target Tracker with Impulse Shake
 * 
 * Retrieved References:
 * - game-animation-knowledge/techniques/camera-systems.md (Sections 2 & 3: Camera follow damping & Simplex/Impulse Shake)
 * - game-animation-knowledge/techniques/physics-and-motion.md (Frame-rate independent exponential damping)
 * - Source Grounding: 04-3d-webgl/threejs/src/math/MathUtils.js (damp helper), 04-3d-webgl/drei/src/core/CameraShake.tsx
 */

class SmoothTargetTracker {
  constructor({ lambda = 6.0, shakeDecay = 5.0, cutoff = 0.005 }) {
    this.x = 0;
    this.y = 0;
    this.lambda = lambda; // Damping convergence rate
    this.shakeDecay = shakeDecay;
    this.shakeIntensity = 0;
    this.cutoff = cutoff;
  }

  // Trigger an impulse shake (e.g. on collision or impact)
  triggerImpulse(intensity = 10.0) {
    this.shakeIntensity = intensity;
  }

  update(targetX, targetY, dt) {
    if (dt <= 0) return { x: this.x, y: this.y, displayX: this.x, displayY: this.y, shakeIntensity: this.shakeIntensity };

    // 1. Frame-rate independent exponential smoothing (MathUtils.damp formula)
    // alpha = 1 - exp(-lambda * dt)
    const alpha = 1 - Math.exp(-this.lambda * dt);
    this.x += (targetX - this.x) * alpha;
    this.y += (targetY - this.y) * alpha;

    // 2. Decaying camera shake offset (drei CameraShake envelope)
    let shakeOffsetX = 0;
    let shakeOffsetY = 0;
    if (this.shakeIntensity > this.cutoff) {
      // Deterministic pseudo-noise shake offset
      const angle = (this.x * 12.9898 + this.y * 78.233) % (Math.PI * 2);
      shakeOffsetX = Math.cos(angle) * this.shakeIntensity;
      shakeOffsetY = Math.sin(angle) * this.shakeIntensity;

      // Exponential decay of shake amplitude
      this.shakeIntensity *= Math.exp(-this.shakeDecay * dt);
    } else {
      this.shakeIntensity = 0;
    }

    return {
      x: this.x,
      y: this.y,
      displayX: this.x + shakeOffsetX,
      displayY: this.y + shakeOffsetY,
      shakeIntensity: this.shakeIntensity
    };
  }
}

// ---------------------- VERIFICATION SUITE ----------------------
console.log('=== Running Knowledge Reuse: SmoothTargetTracker ===');
const tracker = new SmoothTargetTracker({ lambda: 5.0, shakeDecay: 5.0, cutoff: 0.005 });

// 1. Target moves from (0,0) to (100, 200)
console.log('Step 1: Tracking target movement over 1 second...');
for (let i = 0; i < 60; i++) {
  tracker.update(100, 200, 0.016);
}
// After 1s with lambda 5.0, alpha total = 1 - exp(-5.0 * ~1.0) = 1 - exp(-5) = 0.993
console.assert(tracker.x > 95 && tracker.x <= 100, `Tracker X should settle near 100, got ${tracker.x}`);
console.assert(tracker.y > 190 && tracker.y <= 200, `Tracker Y should settle near 200, got ${tracker.y}`);
console.log(`[PASS] Exponential follow convergence verified: pos=(${tracker.x.toFixed(2)}, ${tracker.y.toFixed(2)})`);

// 2. Trigger impulse shake and check decay
console.log('Step 2: Triggering impulse shake and verifying decay...');
tracker.triggerImpulse(15.0);
console.assert(tracker.shakeIntensity === 15.0, 'Impulse intensity must be set');

let state = tracker.update(100, 200, 0.1); // 0.1s
console.assert(state.shakeIntensity < 15.0 && state.shakeIntensity > 5.0, 'Shake must attenuate smoothly');
console.assert(state.displayX !== state.x, 'Display position must include shake offset');

// Step until envelope decays below cutoff (at 5.0 decay, ~2s)
for (let i = 0; i < 50; i++) {
  state = tracker.update(100, 200, 0.05);
}
console.assert(state.shakeIntensity === 0, `Shake intensity must completely settle to 0, got ${state.shakeIntensity}`);
console.assert(state.displayX === state.x, 'Display position must return to tracker center');
console.log('[PASS] Impulse shake decay and centering verified cleanly.');
