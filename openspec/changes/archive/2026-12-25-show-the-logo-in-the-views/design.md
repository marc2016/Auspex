# Design

## Decisions

- **Status bar through an icon font.** VS Code allows only icons from fonts in status bar texts, so `assets/auspex-icons.woff` holds the single-color logo as one glyph (U+E001), contributed as `auspex-logo`.
- **One source for the colored logo.** The toolbar inlines `assets/icon.svg` at build time, and the guide and the editor tabs load the same file.
- **The "Open Treemap" command keeps its symbol**, because it stands for an action and not for Auspex.
- **Screenshots show the real views** with a scan of Auspex 2.0.0, the same data as on the website, without a drawn VS Code window around them.
