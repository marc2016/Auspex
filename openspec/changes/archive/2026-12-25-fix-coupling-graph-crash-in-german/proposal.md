# Proposal

Issue: #2

## Why

Opening the coupling graph with German as the language throws an error and leaves the webview blank. The top bar reads the threshold labels from `coupling.minCouplingOptions`, but the German texts store them under `thresholds`.

## What Changes

- The German texts define the threshold labels under the same key as the English ones.
- The two German keys nothing reads (`thresholds`, `couplingThreshold`) are removed.

## Capabilities

### New Capabilities

- `coupling-graph`

### Modified Capabilities

None.

## Impact

- `webview/src/i18n.ts`
- Tests: `test/topBar.test.ts` renders the real top bar in both languages.
