# Design

## Context

VS Code draws an activity bar icon as a mask in the color of the theme, so it has to be a single-color shape. The Marketplace needs a PNG of at least 128 pixels and shows it on light and dark pages.

## Decisions

- **Two versions of one shape.** `assets/icon.svg` has a night blue ground, so it looks the same on every page. `assets/auspex-icon.svg` has no ground and only one color; the gap between bird and letter keeps the two apart, and is slightly wider there because it is shown at 24 pixels.
- **Plain paths.** The gap is cut into the letter instead of drawn with an SVG mask, so that every renderer shows the same shape.
- **`icon.png` is rendered from `icon.svg`** at 256 pixels, for sharp display on high-resolution screens.
- **The website keeps a copy of `icon.svg`**, because only `website/` is published.
