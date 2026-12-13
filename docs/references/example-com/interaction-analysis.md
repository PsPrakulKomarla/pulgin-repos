# Interaction Analysis — example.com (captured 2026-12-13)

## What was run

| Tool | Parameters | Result |
|---|---|---|
| `capture_interactions` | `maxTriggers: 8`, `maxInlineScreenshots: 0` | `triggersFound: 0`, `interactions: []`, `warnings: []` SOURCE |
| `capture_interactions` (2nd run, with `outputDir`) | same | same — no screenshots written (nothing to capture) SOURCE |
| `inspect_component` selector `a` | matchedRules + states | matched only the UA rule `a:-webkit-any-link { color:-webkit-link; text-decoration:underline; cursor:pointer }` SOURCE |
| `analyze_site` | default | no inline event handlers (`onclick` etc.) observed in DOM SOURCE |

## Observed behaviour

| Trigger | Element | Behaviour | Evidence |
|---|---|---|---|
| click / tap | `body > a` "Learn more" | Navigates to `https://iana.org/help/example-domains` (external, new-context navigation not specified → same tab) | SOURCE (`href` attribute) |
| any custom JS interaction | — | **None found.** No menus, modals, tabs, accordions, carousels, forms, or scroll-driven effects exist on the page | SOURCE (`triggersFound: 0`) |

## What static analysis cannot rule out (unknowns)

| Item | Status | Why |
|---|---|---|
| Link `:hover` / `:focus` / `:visited` appearance | INFERRED | UA defaults; CDP state capture not run (no custom rules matched). Expected: default link colors, underline persists |
| `/s.js` behaviour | PARTIAL | Script loads; its contents were not disassembled. Page renders identically with it, and no handlers were found attached to the DOM, but it could e.g. do analytics beacons — NOT OBSERVED |
| `color-scheme` dark-mode flip | INFERRED | OS dark preference would swap `light-dark()` arms; capture ran under light preference only |
| Keyboard focus visibility | INFERRED | UA default focus ring on the link; not captured |

## Honest summary

The page is **effectively static**: one outbound link with untouched browser-default
styles and zero scripted interactions. Any claim beyond that would be fabrication —
nothing here is marked SOURCE that was not returned by a tool on 2026-12-13.
