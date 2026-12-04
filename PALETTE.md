# Restrained triad (main layout + palette only)

| Role | Hex |
|------|-----|
| Base | `#0E0D0C` |
| Text | `#ECE7DF` |
| Accent | `#9B8FD9` |

Everything else is `color-mix` / alpha of these three in `src/index.css`. Dark is default; light mode swaps base and text roles (`data-theme` on `<html>`).

Hand-rolled glass (inline SVG `filter#lg` + `backdrop-filter`) is applied only on the four KPI cards and the header search field. A soft accent radial sits behind the KPI row. Company logos remain brand images.