# Proposal

Issue: #5

## Why

esbuild and Vite strip types without checking them, and nothing runs the TypeScript compiler. The code had 67 type errors, among them a missing translation that crashed the coupling graph (#2), a wrong field name (#3) and missing texts (#4).

## What Changes

- A script `npm run typecheck` checks the extension, the webview and the tests.
- CI runs it before the tests.
- All existing type errors are fixed. Tests build their nodes and snapshots with helpers that fill in the values they leave out.
- The tooltip of the coupling graph no longer fails for a file without a Code Health score.

This change builds on the fixes for #2, #3 and #4, because the type check only passes with them.

## Capabilities

### New Capabilities

- `type-checking`

### Modified Capabilities

None.

## Impact

- `package.json`, `.github/workflows/ci.yml`, `README.md`
- `src/analyzer/`, `webview/src/components/`: types only, apart from the tooltip above and explicit zeros in the empty tree of the worktree scope
- Tests: `test/fixtures.ts` and the tests that use it
