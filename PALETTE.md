# Liquid glass jobboard palette

Sources refer to [dashersw/liquid-glass-js](https://github.com/dashersw/liquid-glass-js) unless noted. Rendering uses **SVG `feDisplacementMap` on live DOM** via [`@liquidglassjs/core`](https://github.com/Amir-Abushanab/liquid-glass-js) (Amir-Abushanab), **not** dashersw’s WebGL / html2canvas path.

## Canvas

| Token | Value | Source |
|--------|--------|--------|
| `--base` | `#0B0F14` | **derived** — deep ink stage behind the demo; keeps contrast with dashersw’s light-on-glass text |

## Text

| Token | Value | Source |
|--------|--------|--------|
| `--foreground` | `#FFFFFF` | `glass.css:50` (dashersw) |
| `--muted` | `#888888` | **derived** from `controls.css` greys (`#666`, `#444`, `#333`, `#222`); lightened from `#666` for **≥4.5:1** on `#0B0F14` (~5.9:1) |

## Accent (only)

Used only on **Apply**, **links**, **active filters / smart-list pills**, **focus rings**, and **KPI highlights** (top bar / numeric emphasis).

| Token | Value | Source |
|--------|--------|--------|
| `--accent` | `#007AFF` | `controls.css:17`, `controls.css:140`, `controls.css:149` |
| `--accent-hover` | `#0066D6` | **derived** — darker press state for `#007AFF` |
| `--accent-link` | `#007AFF` | same as `--accent` |
| `--accent-on` | `#FFFFFF` | **derived** — control label on filled accent (matches demo primary text) |
| `--accent-tint` | `rgba(0, 122, 255, 0.14)` | **derived** — active pill wash from accent |
| `--accent-tint-strong` | `rgba(0, 122, 255, 0.22)` | **derived** — stronger active / selected wash |

## Glass surfaces (white alpha, not charcoal)

| Token | Value | Source |
|--------|--------|--------|
| `--glass-fill` | `rgba(255, 255, 255, 0.1)` | `controls.css:9` — 10% white fill |
| `--glass-border` | `rgba(255, 255, 255, 0.2)` | `controls.css:11`, `controls.css:129` — 20% white border |
| `--glass-hover` | `rgba(255, 255, 255, 0.3)` | `controls.css:129` — 30% white hover |
| `--panel`, `--surface`, `--raised` | `var(--glass-fill)` | **derived** — map shadcn/Tailwind tokens to glass fill |
| `--frost-*` | same as `--glass-fill` | **derived** — cheap frost path uses fill + `blur(20px)` |
| `--glass-edge-highlight` | `rgba(255, 255, 255, 0.45)` | **derived** — bright top-left specular rim (milky highlight on ink) |

### Frost fallback (no displacement)

| Rule | Value | Source |
|------|--------|--------|
| Backdrop blur | `20px` | `controls.css:9-23` |
| Border | `1px solid rgba(255, 255, 255, 0.2)` | `controls.css:11` |
| Shadow | `0 25px 50px rgba(0, 0, 0, 0.25)` | `container.js:170` |

Implemented as `--shadow-diffuse` in `src/index.css`.

## Background blobs (refraction fodder only)

**Never** used as UI fills, borders, or text. Soft, blurred shapes under glass so SVG refraction has colour to bend.

| Token | Value | Source |
|--------|--------|--------|
| `--blob-coral` | `#FF6B6B` | `styles.css:35` gradient stop |
| `--blob-teal` | `#4ECDC4` | `styles.css:35` gradient stop |
| Blob placement | ~12–14% mix on ink | **derived** — `styles.css:35` uses `linear-gradient(45deg, …)`; blobs approximate that angle in `src/index.css` (`.canvas-blob-*`) |

## @liquidglassjs/core bridge

| Token | Value | Source |
|--------|--------|--------|
| `--glass-paper` | `#FFFFFF` | `@liquidglassjs/core` `src/css/glass.css` default |
| `--glass-ink` | `#000000` | `@liquidglassjs/core` `src/css/glass.css` default |

## Files

- Token definitions: `src/index.css` (`:root`)
- Blob layout: `src/index.css` (`.canvas-blobs`, `.canvas-blob-*`)