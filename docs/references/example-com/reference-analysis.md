# Reference Analysis — example.com

**Slug:** `example-com` · **Analyzed:** 2026-12-13 · **Analyst:** reference-analysis skill (picassoweb MCP)

## STEP A — Classification

| Field | Value | Evidence |
|---|---|---|
| Reference type | `url` (live site) | SOURCE |
| Reference URL | `https://example.com/` | SOURCE (finalUrl identical, no redirect) |
| Target application | Test target for this integration (`docs/references/example-com/`); no production app | SOURCE |
| Intended functionality | Single informational page: localized notice text + one outbound link | SOURCE |
| Visual / functional / both | Visual (the page is deliberately minimal; functionality = one link) | SOURCE |

## Page inventory

| # | Item | Detail | Evidence |
|---|---|---|---|
| 1 | Document | `<html lang="en">`, `<title>Example Domain</title>`, favicon `data:,` (empty), viewport meta `width=device-width,initial-scale=1` | SOURCE (`clone_section` head) |
| 2 | Inline `<style>` (site-wide, one block) | `html{color-scheme:light dark;background:light-dark(#eee,#222)}` + `body{font:16px/1.6 system-ui,sans-serif;max-width:26em;margin:auto;padding:25vh 2em 2em;text-align:center}` | SOURCE (`inspect_component` matchedRules) |
| 3 | Icon | Inline `<svg viewBox="0,0,20,20" width="44" height="44">` — open-book glyph, `aria-hidden="true"`, `display:block; margin:-2.75em auto 0; opacity:.55` | SOURCE (`clone_section` html + `inspect_component`) |
| 4 | Body copy | 6 `<p>` elements: `lang` = en, ar (dir=rtl), zh, fr, ru, es — same notice translated | SOURCE (DOM) |
| 5 | Link | `<a href="https://iana.org/help/example-domains">Learn more</a>` — UA default styles only | SOURCE (`inspect_component` selector `a`) |
| 6 | Script | `<script src="/s.js"></script>` — no event handlers, no inline JS observed | SOURCE (DOM); behavior of `/s.js` **PARTIAL** (loaded but not disassembled) |
| 7 | `p+p` rule | `font-size:.875em; opacity:.6` — paragraphs after the first are smaller/faded | SOURCE (inline style) |

**Absent (verified, not assumed):** no `<h1>`, no nav/header/footer, no images, no forms, no
`blockquote`, no custom fonts, no CSS breakpoints, no custom JS interactions.
`inspect_component selector:"h1"` → `matches: 0`. SOURCE.

## Evidence table

| Claim | Status | Tool / artifact |
|---|---|---|
| Palette = `#000000` / `#0000EE` / `#EEEEEE` | SOURCE | `analyze_site` colors (counts 105 / 7 / 1) |
| Font = `system-ui, sans-serif`, weight 400, line-height 1.6 | SOURCE | `analyze_site` typography + `inspect_component` matchedRules |
| Column = 416px (`max-width:26em`), horizontally centered | SOURCE | computed styles at 1440/768; `margin:0 480px` @1440 |
| Top offset = `25vh` (225px at 900px viewport) | SOURCE | computed `padding:225px 32px 32px` |
| Icon sits 44×44, pulled up `-2.75em`, 55% opacity | SOURCE | computed + inline style |
| Paragraphs 2–6 render at 87.5% size, 60% opacity | SOURCE | inline `p+p` rule; responsive tree heights confirm |
| Only interactive element is the outbound link | SOURCE | `capture_interactions`: `triggersFound: 0` |
| `#EEEEEE` comes from `html` background (`light-dark(#eee,#222)`) | SOURCE | `inspect_component selector:"html"` matchedRules |
| `/s.js` does not alter layout | PARTIAL | page renders identically with it; contents not inspected |
| No behavior beyond link navigation | PARTIAL | `capture_interactions` found none; not audited against all browsers |

## Artifacts

- `screenshots/original-1440.jpg` — viewport 1440×900 (JPEG bytes; see format note below)
- `screenshots/original-full.jpg` — full-page capture (byte-identical to viewport: page height 819.6px < 900px)
- `screenshots/responsive/responsive-{390,768,1440}.jpg`
- `replica/index.html` — local replica (Step D)
- `screenshots/replica-full.jpg` — MD5-identical to `original-1440.jpg` (Step E)

**Format note:** `capture_screenshot` writes JPEG bytes regardless of the requested
extension (observed 2026-12-12 and re-confirmed 2026-12-13). Files were renamed to
`.jpg` to match their actual content.

**License:** example.com content and the book SVG belong to IANA; reproduced here only
as a local visual-verification test artifact, not for publication.
