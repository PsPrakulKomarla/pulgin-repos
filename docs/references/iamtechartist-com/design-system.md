# Design System: iamtechartist.com

## Color Tokens (`SOURCE` — `:root` CSS custom properties)
```css
:root {
  --paper: #F7F4EC;      /* Warm cream graph-paper canvas */
  --card: #FFFFFF;       /* Elevated card surface */
  --sand: #EFEBE0;       /* Secondary warm surface */
  --stage: #EDEEFF;      /* Tinted stage surface */
  --ink: #121225;        /* Primary dark ink & borders */
  --text: #2A2A3F;       /* Body copy */
  --muted: #4A4A62;      /* Subtitles / metadata */
  --slate: #8A8AA0;      /* Subtle labels */
  --night: #121225;      /* Dark surface (music player, marquee) */
  --accent: #2B2BD9;     /* Primary electric blue */
  --accent-hover: #1C1CA6;
  --sun: #FF7A1A;        /* Tangerine / play button / burst */
  --blue: #2B2BD9;
  --tangerine: #FF7A1A;
  --ice: #BE8AFF;        /* Lilac / Playlist */
  --leaf: #2BCB63;       /* Green / Education */
  --pink: #FFB200;       /* Warm yellow-amber / About & bouncing ball */
  --ball: #FF6A12;       /* Hero physics ball & back-to-top */
}
```

## Typography (`SOURCE`)
- **Display (`Unbounded`, self-hosted `unbounded-latin.woff2`)**:
  - `h1`: `800`, `clamp(32px, 4.3vw, 56px)`, `line-height: 1.06`, `letter-spacing: -0.04em`
  - `h2`: `800`, `clamp(34px, 5vw, 66px)`, `line-height: 1.04`, `letter-spacing: -0.045em`
  - `h3`: `700`/`800`, `21px–34px`, `letter-spacing: -0.035em`
- **Body (`Manrope`, self-hosted `manrope-latin.woff2`)**:
  - Body: `500`, `18px`, `line-height: 1.7` (hero `1.55`)
  - Eyebrows (`h6` / `.ta-eyebrow`): `800`, `12.5px–13px`, `uppercase`, `letter-spacing: 0.1em–0.12em`

## Signature Background Pattern (`SOURCE`)
Graph-paper grid built purely with 4 layered CSS `linear-gradient`s at `--ta-sq` and `calc(var(--ta-sq) * 5)` intervals (minor grid `--ta-g1`, major 5x grid `--ta-g5`).
