# Restrained triad (main layout + palette only)

| Role | Hex |
|------|-----|
| Base | `#0E0D0C` |
| Text | `#ECE7DF` |
| Accent | `#9B8FD9` |

Everything else is `color-mix` / alpha of these three in `src/index.css`. Dark is default; light mode swaps base and text roles (`data-theme` on `<html>`).

Liquid glass (`@liquidglassjs/core`) is mounted only on the four KPI cards and the header search field. Company logos remain brand images.