# Proposal

Issue: #34

## Why

After the logo was replaced (#31), the treemap toolbar and the guide still show a telescope or a question mark, the status bar a generic graph symbol, and the editor tabs nothing. The README screenshots show the telescope and the sidebar from before 2.0.0.

## What Changes

- Show the logo in the treemap toolbar, the guide, the editor tabs and the status bar.
- Take the README screenshots and the treemap and system map images of the website again.
- Add the logo to the footer of the website.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `branding`: the logo inside the extension.

## Impact

- `src/panels/`, `src/extension.ts`, `webview/src/components/`, `package.json` (icon contribution), `assets/`, `website/`.
