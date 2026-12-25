# Proposal

Issue: #3

## Why

Selecting a file in the treemap should point out the files it is coupled to. Nothing is highlighted, because the treemap reads the partner's path from `partnerPath`, while the analysis delivers it as `filePath`.

## What Changes

- The treemap reads `filePath`, so coupled files get their outline, stay at full opacity and show their coupling percentage.
- The lookup moves to a small helper so that the tests use the real code and the real data shape.

## Capabilities

### New Capabilities

- `treemap-coupling-highlight`

### Modified Capabilities

None.

## Impact

- `webview/src/components/TreemapViewer.tsx`, `webview/src/utils/coupling.ts`
- Tests: `test/webviewHelpers.test.ts`
