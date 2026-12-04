# Liquid glass jobboard palette

Rendering uses **SVG `feDisplacementMap` on live DOM** via [`@liquidglassjs/core`](https://github.com/Amir-Abushanab/liquid-glass-js) (`mountGlass`, `mountGlassButton`). Role cards and the app shell use a cheaper **frosted** `backdrop-filter` path; KPIs, filters, Apply controls, and active smart-list pills use liquid glass (`src/components/liquid/LiquidGlass.tsx`).

## Reference assets

| Asset | Path |
|--------|------|
| Live demo | https://dashersw.github.io/liquid-glass-js/ |
| Full-page demo screenshot | `/opt/cursor/artifacts/liquid-glass-demo-reference.png` |
| Triad swatch PNG | `/opt/cursor/artifacts/liquid-glass-palette-triad.png` |
| Sample JSON (k-means + pixels) | `/opt/cursor/artifacts/liquid-glass-palette-samples.json` |

Regenerate samples: `node scripts/sample-demo-palette.mjs` (Playwright + pngjs).

## Color triad (exact — jobboard tokens)

Sampled from the live dashersw demo at **1440×900** viewport. Pixel coordinates are **full-page screenshot** space (see demo screenshot).

| Role | Hex | Pixel (x, y) | UI anchor |
|------|-----|--------------|-----------|
| **BASE** | `#1D2633` | (496, 256) | Hero shadow under the landscape (dashboard `--base` / `--triad-base`) |
| **SURFACE** | `#917D88` | (447, 105) | “Hello” glass canvas tint (`--triad-surface`, glass surface mixes) |
| **ACCENT** | `#D55654` | (664, 466) | GitHub repo link (`--triad-accent`, Apply, links, KPI bar, chart bars) |

### Original base sample (before darken)

The hero shadow pixel at **(496, 256)** measured **`#455A79`** on the demo. The dashboard base is **not** used verbatim: the demo is light-forward, so the sample was **darkened** (~42% luminance scale) to **`#1D2633`** for ink-stage contrast behind white glass type. Documented in `scripts/sample-demo-palette.mjs` as `triad.base.originalSample` when present.

### k-means notes

`scripts/sample-demo-palette.mjs` runs **k=10** k-means over the full-page capture (subsampled ~4000 pixels per pass, 20 iterations, RGB Euclidean distance). Clusters are ranked by occupancy. Typical clusters on this demo include mid greens/teals (`#566159` class), sky washes, and coral gradient stops — **not** used directly as UI fills. The **triad above overrides** cluster centroids for the three semantic roles (base / glass surface / accent). Blobs in `src/index.css` use **accent + surface at low opacity** only (never as solid UI chrome).

## CSS tokens (`src/index.css`)

| Token | Value | Notes |
|--------|--------|--------|
| `--triad-base` | `#1D2633` | Canvas, chart tooltip bg |
| `--triad-surface` | `#917D88` | Mixed into `--glass-fill-tinted`, blob `--blob-surface` |
| `--triad-accent` | `#D55654` | `--accent`, links, chart bars, blob `--blob-accent` |
| `--base` | `var(--triad-base)` | `html` / `body` |
| `--foreground` | `#F7F5F6` | Near-white primary text |
| `--muted` | `#A8A0A6` | Secondary text on base |
| `--glass-fill` | `rgba(255,255,255,0.09)` | Frost fallback fill |
| `--glass-fill-tinted` | `color-mix(surface 14%, white 8%)` | Panels / `--surface` |
| `--glass-border` | `rgba(255,255,255,0.2)` | Rims |
| `--accent-tint` | accent @ 22% mix | Hovers, table row wash |
| `--shadow-diffuse` | `0 22px 44px rgba(0,0,0,0.16)` | Soft shell shadow |

## Liquid glass bridge

| Token | Value |
|--------|--------|
| `--glass-paper` | `#FFFFFF` |
| `--glass-ink` | `#1A1218` |
| `--glass-backdrop` | `transparent` (refract uses `.liquid-scene`) |

`.liquid-scene` is a **fixed** viewport-sized layer inside `.ps-glass__refract-inner`, painted with the same base + blob recipe as `.canvas-blobs`, so displaced KPI/filter glass sees consistent colour behind the lens.

## Frost path (role cards, trends panel, mobile filters)

| Rule | Value |
|------|--------|
| Backdrop blur | `20px` saturate `140%` |
| Border | `1px solid var(--glass-border)` |
| Classes | `.frosted-glass`, `.frosted-glass-shell` |

## Files

- Tokens & blobs: `src/index.css`
- Liquid wrapper: `src/components/liquid/LiquidGlass.tsx`
- Apply glass: `src/components/liquid/LiquidGlassApplyLink.tsx`
- Core stylesheet import: `src/main.tsx` (`@liquidglassjs/core/css`)