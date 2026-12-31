# Animations & Interactions: iamtechartist.com

## 1. Interactive Physics Hero (`home-bounce.js` + Matter.js `0.19.0`)
- **Offscreen Glyph Caching**: Each character of `techartıst` (using dotless `ı` so the orange ball becomes its dot) is pre-rendered once onto an offscreen `<canvas>` at `dpr = Math.min(2, devicePixelRatio)` and blitted each frame—avoiding expensive `fillText()` calls at 60fps.
- **Collision Layers**: Uses Matter.js bitmasks (`WALL=1`, `WORD=2`, `DOT=4`, `DEMO=8`) so the word letters collide with the ruler floor (`floorY`), while demo thumbnail balls pass *through* the word floor and settle at `ballFloor = H - 14`.
- **Physics-Clock (`simT`) Sequencing**: Letters and the dot ball drop using accumulated simulation time (`simT`) rather than `setTimeout` wall-clock time, plus a `stemStill()` check so the orange ball never misses a still-falling `"ı"` on slow mobile loads.
- **Direct Manipulation**: Desktop supports `MouseConstraint` grab-and-throw with auto-tidy back to `home` positions after quiet seconds; sleeps when off-screen or tab-hidden; respects `prefers-reduced-motion`.

## 2. Word-Split Scroll Reveal (`home-scroll.js`)
- Wraps each word of `h2.ta-h-rise` in `<span class="ta-h-w"><span>word</span></span>` (`overflow: clip`), keeping `.ta-h-slot` (the colored dot) at the end.
- `IntersectionObserver` (`threshold: 0.18`) triggers `Element.animate([{ transform: 'translateY(108%)' }, { transform: 'none' }], { duration: 720, delay: i * 70, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' })`.

## 3. Scroll-Velocity Skew Marquee (`home-scroll.js`)
- Tracks `scrollY` velocity (`vel`) smoothed exponentially (`dt * 7`), reversing direction on scroll-up (`vel < -20`), increasing speed (`38 + min(900, |vel|) * 0.45`), and applying `skewX` (`±11deg` clamped) via `requestAnimationFrame` only while intersecting.

## 4. Synchronized Bouncing Ball & Card Dip (`home.css` + `home-scroll.js`)
- Uses CSS `@property --hit` (`<number>`, inherits) on `.ta-h-step` cards.
- A 3s horizontal (`ta-step-x`) + 1s vertical squash-and-stretch (`ta-step-y`: `scale: 1.22 0.78` on impact) ball bounces above 4 cards, while 6s keyframed `--hit` pulses dip each card's `translate` and bottom shadow (`6px - var(--hit) * 4px`) in sync (`a.startTime = 0` via `document.getAnimations()`).

## 5. Scroll-Driven Card Image Wipe (`home.css`)
- `@supports (animation-timeline: view())` animates `clip-path: inset(100% 0 0 0 round 16px)` -> `inset(0 0 0 0 round 16px)` across `animation-range: entry 5% entry 85%`.

## 6. Vinyl Player & Fanned Cover Stack (`home.css`)
- `.ta-h-vinyl__disc` uses `repeating-radial-gradient` grooves + `conic-gradient` specular highlight + `animation: ta-turn 5s linear infinite paused` toggled by `.is-playing`.
- `.ta-h-fan img` fans 4 album covers using CSS `--i` index math (`rotate: calc((var(--i) - 1.5) * 9deg)`, expanding to `15deg` and `56px` spread on hover with `--ta-spring`).
