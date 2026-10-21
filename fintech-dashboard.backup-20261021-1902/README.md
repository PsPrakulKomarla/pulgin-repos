# Meridian Intelligence Console

A self-contained Next.js fintech dashboard prototype. Every financial figure is clearly labeled mock data; it has no brokerage, market-data, or account integration.

## Run

```powershell
npm run dev
npm run type-check
npm run build
```

## Included behavior

- Responsive portfolio KPIs, allocation signals, and an interactive seven-day area chart.
- Search and sector filtering for holdings, plus empty, loading, and deliberately triggered error states.
- Client-only mock refresh and CSV export; export contains only the visible mock holdings.
- Keyboard-accessible controls, a skip link, visible focus treatment, semantic table markup, and a reduced-motion fallback.

## Design and data notes

The UI uses only local mock constants in `src/app/page.tsx`. It deliberately makes no API calls, stores no data, and embeds no secrets. Motion is limited to component entrances and control feedback; `prefers-reduced-motion` collapses these effects.
