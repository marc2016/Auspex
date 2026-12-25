# Proposal

Issue: #4

## Why

Two texts of the treemap are missing. The Code Health legend shows no name for the range 6-8 in either language, because it reads a key that does not exist. The German tooltip shows "undefined" for files with several coupling partners, because the plural exists only in English.

## What Changes

- The legend uses the existing text for this range ("Problematisch" / "Problematic").
- The German texts get the missing plural.

## Capabilities

### New Capabilities

- `treemap-texts`

### Modified Capabilities

None.

## Impact

- `webview/src/components/TreemapViewer.tsx`, `webview/src/i18n.ts`
- Tests: `test/treemapTexts.test.ts`
