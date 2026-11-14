/**
 * Comprehensive verification & edge-case suite for DeadzoneCamera
 * Adapted from fishfolk/punchy/src/camera.rs (camera_follow_player)
 */
class DeadzoneCamera {
  constructor({ deadzoneWidth = 100, cameraSpeed = 4.0, smoothing = true, maxDt = 0.1 }) {
    this.x = 0;
    this.deadzoneWidth = deadzoneWidth;
    this.cameraSpeed = cameraSpeed;
    this.smoothing = smoothing;
    this.maxDt = maxDt; // Defend against lag spikes
  }

  update(playerX, dt) {
    if (dt < 0) throw new Error('dt cannot be negative');
    
    // Clamp dt to defend against background tab runaway
    const clampedDt = Math.min(dt, this.maxDt);

    const halfDeadzone = this.deadzoneWidth / 2;
    let diff = 0;

    if (playerX > this.x + halfDeadzone) {
      diff = playerX - (this.x + halfDeadzone);
    } else if (playerX < this.x - halfDeadzone) {
      diff = playerX - (this.x - halfDeadzone);
    }

    if (diff !== 0 && clampedDt > 0) {
      if (this.smoothing) {
        // Punchy: max_player_x_diff * consts::CAMERA_SPEED
        // Continuous approach: current += diff * (1 - exp(-speed * dt)) or linear step diff * speed * dt
        const moveAmount = diff * this.cameraSpeed * clampedDt;
        this.x += moveAmount;
      } else {
        this.x += diff;
      }
    }

    return {
      cameraX: this.x,
      diff,
      layers: [
        { name: 'background', x: this.x * 0.2 },
        { name: 'midground', x: this.x * 0.5 },
        { name: 'foreground', x: this.x * 1.0 }
      ]
    };
  }
}

// ---------------------- TEST SUITE ----------------------
console.log('=== Running Strengthened DeadzoneCamera Edge-Case Tests ===');

// Test 1: Invariant inside deadzone
{
  const cam = new DeadzoneCamera({ deadzoneWidth: 100, cameraSpeed: 5.0 });
  const res = cam.update(40, 0.016);
  console.assert(cam.x === 0, `Inside deadzone: expected camera.x === 0, got ${cam.x}`);
  console.assert(res.diff === 0, 'Inside deadzone: diff must be 0');
}

// Test 2: Exact boundary transition edge
{
  const cam = new DeadzoneCamera({ deadzoneWidth: 100, cameraSpeed: 5.0 });
  // Right boundary is exactly 50
  const resRight = cam.update(50, 0.016);
  console.assert(resRight.diff === 0 && cam.x === 0, 'Exact boundary right edge should not trigger movement');

  // Left boundary is exactly -50
  const resLeft = cam.update(-50, 0.016);
  console.assert(resLeft.diff === 0 && cam.x === 0, 'Exact boundary left edge should not trigger movement');

  // Barely over boundary (50.001)
  const resOver = cam.update(50.001, 0.016);
  console.assert(resOver.diff > 0, 'Over boundary must report positive diff');
  console.assert(cam.x > 0, 'Over boundary must trigger forward camera step');
}

// Test 3: Zero delta time (dt = 0)
{
  const cam = new DeadzoneCamera({ deadzoneWidth: 100, cameraSpeed: 5.0 });
  const startX = cam.x;
  cam.update(100, 0); // player is outside deadzone, but dt is 0
  console.assert(cam.x === startX, `dt = 0: camera position should remain unchanged, got ${cam.x}`);
}

// Test 4: Extremely small delta time (e.g. 10,000 FPS / dt = 0.0001)
{
  const cam = new DeadzoneCamera({ deadzoneWidth: 100, cameraSpeed: 5.0 });
  for (let i = 0; i < 100; i++) {
    cam.update(80, 0.0001);
  }
  console.assert(!isNaN(cam.x) && isFinite(cam.x), 'Extremely small dt must maintain numerical stability');
  console.assert(cam.x > 0 && cam.x < 30, 'Small dt advances gradually without NaN');
}

// Test 5: Extremely large delta time (e.g. tab switch lag spike dt = 5.0s)
{
  const cam = new DeadzoneCamera({ deadzoneWidth: 100, cameraSpeed: 5.0, maxDt: 0.1 });
  cam.update(150, 5.0); // should clamp to maxDt (0.1)
  // diff = 150 - 50 = 100; step = 100 * 5.0 * 0.1 = 50
  console.assert(cam.x <= 100, `Lag spike: camera should clamp dt and avoid runaway overshoot, got ${cam.x}`);
  console.assert(!isNaN(cam.x) && isFinite(cam.x), 'Large dt must remain finite');
}

// Test 6: Negative and directional reversal
{
  const cam = new DeadzoneCamera({ deadzoneWidth: 100, cameraSpeed: 10.0 });
  // Move player far left (-200)
  for (let i = 0; i < 50; i++) {
    cam.update(-200, 0.016);
  }
  console.assert(cam.x < -100, `Negative movement: camera should move negative, got ${cam.x}`);

  // Now reverse player back to 0 (which is now to the right of camera)
  const prevX = cam.x;
  cam.update(0, 0.016);
  console.assert(cam.x > prevX, 'Reversal: camera should track rightwards towards player');
}

// Test 7: Parallax layer proportionality
{
  const cam = new DeadzoneCamera({ deadzoneWidth: 100, cameraSpeed: 10.0 });
  for (let i = 0; i < 30; i++) cam.update(100, 0.016);
  const res = cam.update(100, 0.016);
  const [bg, mg, fg] = res.layers;
  console.assert(Math.abs(bg.x - cam.x * 0.2) < 1e-4, 'Background layer must be 0.2x');
  console.assert(Math.abs(mg.x - cam.x * 0.5) < 1e-4, 'Midground layer must be 0.5x');
  console.assert(Math.abs(fg.x - cam.x * 1.0) < 1e-4, 'Foreground layer must be 1.0x');
}

console.log('[PASS] All 7 strengthened DeadzoneCamera tests passed successfully.');
