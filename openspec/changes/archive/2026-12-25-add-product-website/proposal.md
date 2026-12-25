# Proposal

Issue: #29

## Why

People who have not installed Auspex only find the README, which lists features but does not show the idea behind the extension. A product website explains it in one screen and leads to the download.

## What Changes

- Add a static product website in `website/`: what Auspex does, its views, privacy, and how to install it.
- Show an interactive treemap of Auspex's own code that can be colored by complexity, changes, or both.
- Show the views as they look in version 2.0.0.
- Publish the folder to GitHub Pages with a workflow when it changes on `main`.
- Link the website from the README.

## Capabilities

### New Capabilities
- `product-website`: content, privacy and publishing of the public website.

### Modified Capabilities

None.

## Impact

- New: `website/`, `.github/workflows/website.yml`. Changed: `README.md`.
- The extension and its package do not change: `.vscodeignore` lists the shipped files, and `website/` is not one of them.
- The repository owner has to select "GitHub Actions" as the Pages source once.
