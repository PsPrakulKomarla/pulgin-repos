# Reference Analysis: iamtechartist.com

## STEP A — Identification
- **Reference type**: `url` (`https://iamtechartist.com/`)
- **Target application**: Reference architecture & animation study for future web/interactive projects
- **Reference scope**: Visual + interaction + motion + technical architecture

## Architecture Summary (SOURCE-verified)
- **CMS / Hosting**: WordPress on WordPress.com Atomic (`nginx`, Batcache, GeneratePress theme `3.6.1`, Jetpack).
- **Zero heavy UI/animation frameworks**: No React, Next.js, GSAP, Three.js, Lenis, or Framer Motion. Built entirely with **vanilla ES6 IIFEs**, **Matter.js `0.19.0`**, **Web Animations API (`Element.animate`)**, **IntersectionObserver**, **CSS Scroll-Driven Animations (`animation-timeline: view()`)**, and **CSS `@property`**.
- **2D Canvas vs WebGL**: Uses a single high-DPI 2D `<canvas>` (`dpr = Math.min(2, devicePixelRatio)`) with Matter.js `0.19.0`—no WebGL/Three.js shaders on the homepage.

## Evidence Table
| Claim | Status | Source |
|---|---|---|
| WordPress + GeneratePress + Matter.js 0.19.0 | `SOURCE` | Live DOM scripts & `home-bounce.js` |
| Self-hosted `Unbounded` (800/700) + `Manrope` (500-800) `.woff2` | `SOURCE` | Live DOM `<link rel="preload">` & computed styles |
| Physics-clock (`simT`) drop orchestration + offscreen glyph caching | `SOURCE` | `home-bounce.js` lines 55-120 |
| Word-split heading reveal (`720ms`, `70ms` stagger, `cubic-bezier(.2,.8,.2,1)`) | `SOURCE` | `home-scroll.js` lines 6-22 |
| Velocity-skewed marquee (`scrollY` velocity -> `skewX` + speed) | `SOURCE` | `home-scroll.js` lines 24-44 |
| CSS `@property --hit` ball-bounce card dip synchronization | `SOURCE` | `home.css` + `home-scroll.js` lines 46-54 |
| Scroll-driven image wipe (`animation-timeline: view()`, `clip-path: inset(...)`) | `SOURCE` | `home.css` (`ta-wipe`) |
