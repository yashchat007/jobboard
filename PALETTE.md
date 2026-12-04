# Restrained triad palette

The jobboard uses **exactly three** sRGB hex values. Every other color is a `color-mix()` (or equivalent alpha) of these tokens. No blues, greens, corals, or rainbow UI.

| Role | Hex | Usage |
|------|-----|--------|
| **Base** | `#0E0D0C` | Dark mode canvas, ink-on-ink blobs, text on accent controls |
| **Text** | `#ECE7DF` | Dark mode primary copy; light mode canvas |
| **Accent** | `#9B8FD9` | Sparingly: active filter ring, primary chart bars, focus rings, one KPI highlight, links, Apply outline |

## Light mode

`data-theme="light"` on `<html>` inverts roles:

- Background → `#ECE7DF` (`--c-text`)
- Primary text → `#0E0D0C` (`--c-base`)
- Accent → `#9B8FD9` (unchanged)

Glass, borders, muted, and shadows re-derived from the same three tokens (see `src/index.css`).

## Derived tokens (no extra hex)

| Token | Dark | Light |
|-------|------|-------|
| Muted | `color-mix(c-text 50%, c-base)` | `color-mix(c-base 50%, c-text)` |
| Glass fill | `color-mix(c-text 8%, transparent)` | `color-mix(c-base 6%, transparent)` |
| Glass border | `color-mix(c-text 14%, transparent)` | `color-mix(c-base 12%, transparent)` |
| Blob A / B | ink-on-ink text/accent mixes on base | same mixes on text background |

## Liquid glass

- **Refraction:** `@liquidglassjs/core` SVG `feDisplacementMap` on live DOM (`LiquidGlass`, `LiquidGlassApplyLink`).
- **Scene:** `.liquid-scene` + `.canvas-blob-*` use `--blob-a` / `--blob-b` only.
- **Cheap frost:** role cards, trends shell, table — `backdrop-filter: blur(20px)` + glass tokens.

## Verification

```bash
npm run build
rg -i '#[0-9a-f]{3,8}' dist/assets/*.css src --glob '!**/company-careers.ts'
```

Allowed literals in app source: `#0E0D0C`, `#ECE7DF`, `#9B8FD9` (case-insensitive) and `#` in careers URL fallback only.