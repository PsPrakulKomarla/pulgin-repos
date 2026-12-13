# Design System — example.com (extracted)

All values from `analyze_site` + `inspect_component` computed styles, 2026-12-13. Everything below is SOURCE unless marked.

## Colors

| Token | Value | Usage (counts from `analyze_site`) |
|---|---|---|
| `--color-text` | `#000000` (rgb 0,0,0) | 105 occurrences: text 13, border 65, decoration 13, fill 13, stroke 1 |
| `--color-link` | `#0000EE` (rgb 0,0,238) | 7 occurrences: text 1, border 5, decoration 1 — UA `-webkit-link` default |
| `--color-bg` | `#EEEEEE` light / `#222222` dark | 1 occurrence: `html` background via `light-dark(#eee,#222)` |

No CSS custom properties exist on the page (`variables: []` for every color). SOURCE.

## Typography

| Property | Value | Source |
|---|---|---|
| Font family | `system-ui, sans-serif` (7 elements) | `analyze_site` typography |
| Font weight | `400` only | `analyze_site` weights |
| Font style | `normal` only | `analyze_site` styles |
| Base size / line-height | `16px / 1.6` (25.6px) | author rule `font:16px/1.6 system-ui,sans-serif` |
| Scaled paragraphs | `0.875em` (14px), `opacity:.6` | inline `p+p` rule |
| Text alignment | `center` | author rule on `body` |
| Headings | none on the page | `h1` selector → 0 matches |

## Spacing & layout tokens

| Token | Value | Notes |
|---|---|---|
| `--column-max` | `26em` (416px @16px) | `max-width:26em` on `body` |
| `--page-gutter` | `2em` (32px) | horizontal `padding` on `body` |
| `--top-offset` | `25vh` (225px @900px viewport) | vertical top padding — scales with viewport height |
| `--icon-size` | `44px` | svg `width`/`height` |
| `--icon-pull` | `-2.75em` (−44px) | `margin` top on svg, pulls icon into the top padding |
| `--icon-opacity` | `0.55` | svg opacity |
| Paragraph rhythm | `1em` (16px) UA margin; scaled to `0.875em` (14px) after first | computed `margin:16px/14px 0px` |
| Border radius / shadows / borders | none | computed `border:0px none`, `border-radius:0px` |

## Extracted token block (`:root` equivalent)

```css
:root {
  --color-text: #000000;
  --color-link: #0000ee;          /* UA default, not overridden */
  --color-bg: #eeeeee;            /* light-dark(#eee,#222) */
  --font-body: system-ui, sans-serif;
  --text-base: 16px;
  --lh-base: 1.6;
  --column-max: 26em;
  --page-gutter: 2em;
  --top-offset: 25vh;
  --icon-size: 44px;
  --icon-pull: -2.75em;
  --icon-opacity: 0.55;
}
```

## Full author stylesheet (verbatim, `SOURCE`)

```css
html { color-scheme: light dark; background: light-dark(#eee, #222); }
body { font: 16px/1.6 system-ui, sans-serif; max-width: 26em; margin: auto;
       padding: 25vh 2em 2em; text-align: center; }
svg  { display: block; margin: -2.75em auto 0; opacity: .55; }
p+p  { font-size: .875em; opacity: .6; }
```

Dark mode: `color-scheme: light dark` means the `dark` arm (`#222` bg) activates only
when the OS/browser prefers dark. NOT OBSERVED directly (capture ran under light
preference) — the dark rendering itself is INFERRED from the `light-dark()` function.
