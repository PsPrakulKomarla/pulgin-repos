# Responsive Analysis — example.com (extracted 2026-12-13)

Tool: `extract_responsive` at widths **390 / 768 / 1440** (viewport height 900), `outputDir: screenshots/responsive/`. SOURCE.

## Breakpoints

- `breakpoints: []`, `mediaQueries: []` — **the page declares no responsive breakpoints.**
  Responsive behaviour is entirely fluid: `max-width:26em` + `margin:auto` + percentage-free
  padding. SOURCE.

## Per-width behaviour

| Property | 390px (mobile) | 768px (tablet) | 1440px (desktop) |
|---|---|---|---|
| `body` box | x=0, width **326px** (viewport − 2×32px gutter; `max-width` not reached) | centered, width **416px** (= `26em`, `margin:0 144px`) | centered, width **416px**, `margin:0 480px` |
| `body` padding | `225px 32px 32px` (top = 25vh @900) | same | same |
| Icon | 44×44 at x=173 (centered), `margin-top:-44px` | 44×44 at x=362 | 44×44 at x=698 |
| Primary paragraph | 326px wide, 3 lines (h≈102px) | 416px, 3 lines (h≈77px) | 416px, 3 lines (h≈77px) |
| Localized paragraphs | wrap to narrower measure, taller boxes (e.g. ru: h≈112px @390 vs 112px @1440 — line count changes with width) | intermediate | shortest wrapping |
| Link position | x=155, y=834 | x=344, y=764 | x=680, y=764 |
| Page height | 900px (content 890px) | 900px (content 820px) | 900px (content 820px) |

Key observation: below ~448px (`26em` + 64px gutter) the column stops narrowing at the
gutter and text rewraps; at ≥768px the column is pinned at 416px and only its x-offset
changes. The layout is **fluid with a cap**, not breakpoint-driven. SOURCE (measured boxes).

`p+p` scaling (14px, opacity .6) is identical at every width — no type ramp changes. SOURCE.

## Screenshots per width

| Width | File | Bytes |
|---|---|---|
| 390 | `screenshots/responsive/responsive-390.jpg` | 50 261 |
| 768 | `screenshots/responsive/responsive-768.jpg` | 53 514 |
| 1440 | `screenshots/responsive/responsive-1440.jpg` | 58 785 (byte-identical to `original-1440.jpg`) |

All are JPEG regardless of any `.png` name (tool writes JPEG; see reference-analysis.md format note). SOURCE (magic-byte check).
