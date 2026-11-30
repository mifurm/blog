# Diagram generator

Every figure in the article is drawn by code, so the layout is exact and the output is identical on every device.

- **Text** is shaped with [Inter](https://rsms.me/inter/) (via `fontkit`, including kerning) and converted to glyph outlines. Each glyph outline is defined once per SVG and reused, so files stay small (80 to 130 KB) and no font needs to be installed to view them.
- **Icons** come from [Lucide](https://lucide.dev) (ISC).
- **Themes** are semantic tokens in [`lib/theme.mjs`](lib/theme.mjs), so each figure is generated twice from one layout: `fig-NN-*.svg` (light) and `fig-NN-*-dark.svg` (dark).
- **Guard rails**: text is measured before it is drawn. If a label does not fit its box, the build prints a warning and exits non-zero.

Colour meaning is consistent across figures: blue is platform, purple is AI services and agents, teal is local data and the isolated boundary, amber is humans and authority, green is what keeps working, red is failure or a blocked path, and slate is existing systems that stay authoritative.

## Usage

```bash
npm ci
npm run build              # all figures -> ../../articles/beyond-data-residency/images
node build.mjs fig-02      # only figures whose file name contains "fig-02"
npm run png                # PNG previews in _preview/ (uses headless Chromium via Playwright)
node render-png.mjs --og   # social-share card: images/og-card.png (1200x630)
```

Playwright needs a Chromium build once: `npx playwright install chromium`.

## Layout

| Path | Purpose |
| --- | --- |
| `figures/*.mjs` | One module per figure: `meta` (size, title, description) and `draw(d)`. |
| `lib/kit.mjs` | Drawing primitives: cards, containers, chips, pills, arrows with rounded corners, auto-wrapping paragraphs. |
| `lib/text.mjs` | Text measurement, word wrapping and glyph outlines. |
| `lib/theme.mjs` | Light and dark colour tokens. |
| `build.mjs` / `render-png.mjs` | Entry points. |

To change a diagram, edit its module in `figures/`, run `npm run build`, and review the result in `_preview/`.
