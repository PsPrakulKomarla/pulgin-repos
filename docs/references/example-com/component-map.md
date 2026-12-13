# Component Map — example.com (extracted 2026-12-13)

Evidence: `analyze_site` components + `inspect_component` (selector/box-model) + `clone_section` DOM. SOURCE unless marked.

## Component families

| # | Component | Boundary (selector) | Role | States observed |
|---|---|---|---|---|
| 1 | Page shell | `html > body` | Single centered column, `max-width:26em`, `margin:auto`, `padding:25vh 2em 2em`, `text-align:center` | default only |
| 2 | Inline icon | `body > svg` | Decorative open-book glyph, 44×44, `aria-hidden="true"`, `display:block`, `margin:-2.75em auto 0`, `opacity:.55`, stacking context | default only |
| 3 | Notice paragraph (primary) | `body > p[lang="en"]` | First paragraph: full size (16px), full opacity, `margin:16px 0` | default only |
| 4 | Notice paragraph (localized) | `body > p[lang]:not([lang="en"])` | ar/zh/fr/ru/es translations: `0.875em`, `opacity:.6`, `margin:14px 0`; `[lang="ar"]` carries `dir="rtl"` | default only |
| 5 | Outbound link | `body > a` | Inline, `color:rgb(0,0,238)`, underline, `cursor:pointer`, box 80.13×21 @1440 | default only (no `:hover` capture — see below) |
| 6 | Site script | `body > script[src="/s.js"]` | Non-rendered; no observed effect on layout | n/a |

## Boundaries & notes

- **No heading, nav, header, footer, form, image, or list components exist.** (`h1` → 0 matches.) SOURCE.
- The icon is **not** a component with variants; it is a raw inline SVG with two
  internal groups (`path`, `g > path#q + use`).
- Paragraph scaling is a **structural** rule (`p+p`), not per-element classes: the
  primary/secondary distinction falls out of DOM order. SOURCE.
- Stacking contexts: `svg`, and localized `<p>` elements report `stackingContext:true`
  (opacity < 1 creates them). SOURCE (`extract_layout`).
- States: `includeStates` hover/focus capture was not run because
  `capture_interactions` returned `triggersFound: 0` and the only interactive element
  uses untouched UA link styles (matchedRules = `a:-webkit-any-link` UA rule only).
  Link `:hover`/`:visited` appearance is therefore **INFERRED** to be the browser
  default (underline + default colors), not verified. PARTIAL.

## `analyze_site` component census (2026-12-13)

- analyzedElements: 14 / totalElements: 22, `truncated: false`
- Element mix: `style`, `svg` (+`path`,`g`,`use`), 6 × `p`, `a`, `script`, `head` metadata —
  consistent with the component list above. SOURCE.
