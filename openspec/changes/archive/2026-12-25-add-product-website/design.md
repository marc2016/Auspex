# Design

## Context

The repository has no website and no Pages setup. The extension is packaged from a list of allowed files, so a new top-level folder does not reach users.

## Goals / Non-Goals

**Goals:**
- A site that can be changed by editing a file, without a build.
- Claims and figures that come from Auspex itself.

**Non-Goals:**
- A German version, a blog or full documentation. The README stays the documentation.
- Figures that update on their own.

## Decisions

- **Plain HTML, CSS and JavaScript in `website/`** instead of a site generator: it is one page, and dependencies would need upkeep. `docs/` was not used because it suggests documentation.
- **Publish with GitHub Actions** instead of from a branch: only `website/` becomes public as a site, and no generated branch is needed.
- **The treemap is drawn by a small script from `data.js`** instead of loading the webview of the extension, which is far larger and needs messages from VS Code. "Both" uses the formula of the hotspot list, so the page ranks files as the extension does.
- **Colors from light blue to red** instead of the green to red of the extension: they are easier to tell apart with a color vision deficiency.
- **The font is served from the site**: visitors' addresses do not go to a font provider, which fits an extension without telemetry.
- **Screenshots come from the built webview with a scan of this repository**, because the README screenshots still show the sidebar from before 2.0.0.

## Risks / Trade-offs

- [Figures and screenshots age] → the page names the version they were measured with.
- [The workflow fails until Pages is enabled] → the setup step is stated in the workflow and the pull request; the workflow can be started by hand afterwards.
