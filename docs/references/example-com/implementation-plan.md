# Implementation Plan — example.com replica

**Goal:** prove the reference-analysis → build → verify loop end-to-end (self-improving
agent integration, Phase 7). The replica exists to be pixel-diffed, not published.

## Stack choice

- **Static single-file HTML + inline CSS.** The original ships one inline `<style>` block
  and zero dependencies — any framework would be invented complexity (ponytail: laziest
  thing that works). SOURCE (extracted stylesheet).
- No build step, no package.json, no JS (the original's `/s.js` has no observable effect —
  PARTIAL; deliberately omitted and recorded as a deviation below).

## File layout (what was built)

```
docs/references/example-com/
├── reference-analysis.md        # Step C — classification + evidence table
├── design-system.md             # Step C — tokens + verbatim author stylesheet
├── component-map.md             # Step C — components + states
├── interaction-analysis.md      # Step C — captured behaviour + unknowns
├── responsive-analysis.md       # Step C — per-width measurements
├── implementation-plan.md       # this file
├── replica/
│   └── index.html               # Step D — the replica (single file)
└── screenshots/
    ├── original-1440.jpg        # captured original (viewport 1440×900)
    ├── original-full.jpg        # full-page original (identical: page < viewport height)
    ├── replica-full.jpg         # replica render (MD5-identical to original-1440.jpg)
    └── responsive/
        ├── responsive-390.jpg
        ├── responsive-768.jpg
        └── responsive-1440.jpg
```

## Recreated vs simplified

| Aspect | Decision |
|---|---|
| Author stylesheet (html/body/svg/p+p rules) | **Recreated verbatim** (SOURCE — extracted rule-by-rule) |
| Book SVG icon (viewBox, path data, rotation group) | **Recreated verbatim** from `clone_section` output |
| 6 localized paragraphs (incl. `lang`, `dir="rtl"`) | **Recreated verbatim** (text is IANA's; local test artifact only) |
| Link `href` + "Learn more" | **Recreated verbatim** |
| `<script src="/s.js">` | **Omitted** — no observable effect; deviation recorded below |
| Empty favicon `data:,`, viewport meta, `<title>` | **Recreated** (title participates in screenshots only via browser chrome — not pixel-relevant) |
| Dark-mode `light-dark()` arm | **Recreated verbatim**; only the light arm was ever rendered/verified |

## Explicit non-goals

- Not a published clone; IANA content stays inside `docs/references/example-com/`.
- No pixel verification of the dark-mode arm (never captured — INFERRED).
- No cross-browser verification (all captures are Chromium via picassoweb).
- No attempt to reproduce `/s.js` telemetry behaviour.

## Verification (Step E) — results

| Run | Method | Result |
|---|---|---|
| 1 | `compare_replica` (`replicaPath`, fullPage, 1440×900) | **matchPercent 100**, mismatchedPixels 0, aaPixels 0 / 1 296 000, `worstRegions: []`, `warnings: []` SOURCE |
| 2 | `compare_replica` (`replicaUrl` via local HTTP, same options) | **matchPercent 100**, same figures SOURCE |
| 3 | Independent byte check | `replica-full.jpg` **MD5 = `2d1e2f4ca48e608aa1b62371c2554997`** = `original-1440.jpg` (pixel-identical render) SOURCE |

Residual differences: **none at 1440×900 light mode.** Unverified: dark mode, widths
other than the compared viewport (responsive shots exist for the original only at this
point), non-Chromium browsers.

## Open questions

1. Does `/s.js` matter for any future target? (For example.com: no observable effect.)
2. Should `compare_replica` runs be scripted into `skill-intelligence-tests/` for
   regression use? Currently manual — network + Chrome required, so not part of the
   offline suite.
