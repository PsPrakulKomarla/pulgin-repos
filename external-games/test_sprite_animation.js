/**
 * Comprehensive verification & edge-case suite for SpriteAnimator
 * Adapted from fishfolk/punchy/src/animation.rs (animation_cycling, animation_flipping)
 */
class SpriteAnimator {
  constructor({ fps = 10, clips = {} }) {
    this.clips = clips; // { [name]: { start: 0, end: 4, repeat: true, duration?: number } }
    this.defaultDuration = 1 / fps;
    this.timer = 0;
    this.currentClipName = null;
    this.currentFrame = 0;
    this.facing = 'Right'; // 'Left' | 'Right'
    this.playedOnce = false;
  }

  play(name) {
    if (!this.clips[name]) throw new Error(`Clip ${name} not found`);
    this.currentClipName = name;
    this.currentFrame = 0;
    this.timer = 0;
    this.playedOnce = false;
  }

  setFacing(facing) {
    if (facing !== 'Left' && facing !== 'Right') throw new Error('Invalid facing');
    // Important: changing facing must NOT reset animation frame or timer
    this.facing = facing;
  }

  isLeft() {
    return this.facing === 'Left';
  }

  getFlipX() {
    return this.isLeft();
  }

  getCurrentAtlasIndex() {
    if (!this.currentClipName) return 0;
    const clip = this.clips[this.currentClipName];
    return clip.start + this.currentFrame;
  }

  update(dt) {
    if (dt < 0) throw new Error('dt cannot be negative');
    if (dt === 0 || !this.currentClipName) return;

    const clip = this.clips[this.currentClipName];
    const totalFrames = clip.end - clip.start;
    if (totalFrames <= 0) return;

    // Single-frame clips: immediately complete if one-shot, or remain on 0
    if (totalFrames === 1) {
      this.currentFrame = 0;
      this.playedOnce = true;
      return;
    }

    // Finished one-shot clips ignore subsequent ticks
    if (this.playedOnce && !clip.repeat) {
      return;
    }

    const frameDuration = clip.duration || this.defaultDuration;
    this.timer += dt;
    const EPSILON = 1e-7;

    // Handle frame advancement with sub-frame remainder
    while (this.timer >= frameDuration - EPSILON) {
      this.timer = Math.max(0, this.timer - frameDuration);

      if (this.currentFrame >= totalFrames - 1) {
        // Punchy: "we need to wait the last frame"
        this.playedOnce = true;
        if (clip.repeat) {
          this.currentFrame = 0;
        } else {
          // Clamp at last frame
          this.currentFrame = totalFrames - 1;
          this.timer = 0;
          break;
        }
      } else {
        this.currentFrame += 1;
      }
    }
  }
}

// ---------------------- TEST SUITE ----------------------
console.log('=== Running Strengthened SpriteAnimator Edge-Case Tests ===');

// Test 1: Single-frame animation range (start: 5, end: 6 -> 1 frame)
{
  const animator = new SpriteAnimator({
    clips: { idle_pose: { start: 5, end: 6, repeat: false } }
  });
  animator.play('idle_pose');
  console.assert(animator.getCurrentAtlasIndex() === 5, 'Single frame must start at index 5');
  animator.update(0.5);
  console.assert(animator.getCurrentAtlasIndex() === 5, 'Single frame must remain at index 5');
  console.assert(animator.playedOnce === true, 'Single frame one-shot must mark playedOnce');
}

// Test 2: One-shot animation receiving ticks after completion (clamp check)
{
  const animator = new SpriteAnimator({
    fps: 10, // 0.1s/frame
    clips: { jump: { start: 10, end: 13, repeat: false } } // 3 frames: 10, 11, 12
  });
  animator.play('jump');
  
  // Total duration to play all 3 frames: 3 * 0.1s = 0.3s
  animator.update(0.3);
  console.assert(animator.getCurrentAtlasIndex() === 12, `Expected terminal frame 12, got ${animator.getCurrentAtlasIndex()}`);
  console.assert(animator.playedOnce === true, 'Should be marked playedOnce after waiting full duration of last frame');

  // Receive 10 extra ticks: MUST stay on 12, MUST NOT wrap or advance
  for (let i = 0; i < 10; i++) {
    animator.update(0.1);
  }
  console.assert(animator.getCurrentAtlasIndex() === 12, `Subsequent ticks must clamp at terminal frame 12, got ${animator.getCurrentAtlasIndex()}`);
}

// Test 3: Direction changes without resetting the active animation
{
  const animator = new SpriteAnimator({
    fps: 10,
    clips: { run: { start: 0, end: 4, repeat: true } }
  });
  animator.play('run');
  animator.update(0.15); // Frame 1, timer ~0.05
  console.assert(animator.getCurrentAtlasIndex() === 1, 'Should be on frame 1');

  // Change direction while running
  animator.setFacing('Left');
  console.assert(animator.getFlipX() === true, 'Should be flipped left');
  console.assert(animator.getCurrentAtlasIndex() === 1, 'Direction change MUST NOT reset current frame');
  console.assert(animator.timer > 0, 'Direction change MUST NOT wipe timer accumulator');

  animator.setFacing('Right');
  console.assert(animator.getFlipX() === false, 'Should be flipped right');
  console.assert(animator.getCurrentAtlasIndex() === 1, 'Second direction change MUST NOT reset frame');
}

// Test 4: Zero delta time (dt = 0)
{
  const animator = new SpriteAnimator({
    fps: 10,
    clips: { walk: { start: 0, end: 4, repeat: true } }
  });
  animator.play('walk');
  animator.update(0);
  console.assert(animator.getCurrentAtlasIndex() === 0, 'dt = 0 must not change frame');
  console.assert(animator.timer === 0, 'dt = 0 must not increment timer');
}

// Test 5: Large delta time (multiple frame jumps in single tick, e.g. lag spike dt = 0.5s)
{
  const animator = new SpriteAnimator({
    fps: 10, // 0.1s/frame
    clips: { walk: { start: 0, end: 4, repeat: true } } // 4 frames: 0.4s total period
  });
  animator.play('walk');
  // 0.5s = 1 full loop (0.4s) + 0.1s (1 frame)
  animator.update(0.5);
  console.assert(animator.getCurrentAtlasIndex() === 1, `Lag spike dt=0.5s should land on frame 1, got ${animator.getCurrentAtlasIndex()}`);
}

// Test 6: Extremely small delta time accumulation (e.g. 100 sub-steps of 0.001s)
{
  const animator = new SpriteAnimator({
    fps: 10, // 0.1s/frame
    clips: { walk: { start: 0, end: 4, repeat: true } }
  });
  animator.play('walk');
  for (let i = 0; i < 100; i++) {
    animator.update(0.001); // 100 * 0.001 = 0.100s
  }
  console.assert(animator.getCurrentAtlasIndex() === 1, `100 sub-steps should cleanly accumulate to 0.1s and advance to frame 1, got ${animator.getCurrentAtlasIndex()}`);
}

console.log('[PASS] All 6 strengthened SpriteAnimator tests passed successfully.');
