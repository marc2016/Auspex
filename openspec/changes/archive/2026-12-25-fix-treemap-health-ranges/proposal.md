# Proposal

Issue: #17

## Why

The Code Health legend of the treemap calls scores above 8 healthy, but tiles turn green only from 9. A file with 8.5 is orange, which the legend does not explain. The system map already shows the right ranges.

## What Changes

- The legend gives the ranges <6, 6-8.9 and 9-10.

This change builds on the fix for #4, which names the middle range in the same line.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `treemap-texts`: the legend states the ranges the colors use.

## Impact

- `webview/src/components/TreemapViewer.tsx`
- Tests: `test/treemapTexts.test.ts`
