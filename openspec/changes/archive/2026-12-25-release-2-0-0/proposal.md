# Proposal

Issue: #27

## Why

The changes merged since 1.9.0 reach users only with a new release. The changelog marks the restructured sidebar as breaking, so by Semantic Versioning the next version is 2.0.0.

## What Changes

- The version in `package.json` and `package-lock.json` is 2.0.0.
- The entries under "Unreleased" move to a section for 2.0.0.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

- `package.json`, `package-lock.json`, `CHANGELOG.md`. No change to the code.
- The workflow `Create Release & Package VSIX` publishes the release on GitHub after the merge.
