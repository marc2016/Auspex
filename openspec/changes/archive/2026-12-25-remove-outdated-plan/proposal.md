# Proposal

Issue: #9

## Why

`plan.md` is the first prompt for a web app with a backend, Docker Compose, ECharts and tree-sitter. Auspex became a VS Code extension instead, so the file misleads people and agents who take it for the current plan.

## What Changes

- `plan.md` is removed. The README describes what Auspex does, and `openspec/specs/` holds the current requirements. The old text stays in the Git history.
- `.vscodeignore` no longer lists it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

- `plan.md`, `.vscodeignore`. No change to the extension.
