# Proposal

Issue: #33

## Why

The new logo (#31, #34) reaches VS Code and the Marketplace only with a new release. Nothing else in the extension changed since 2.0.0, so the next version is 2.0.1.

## What Changes

- The version in `package.json` and `package-lock.json` is 2.0.1.
- The entries under "Unreleased" move to a section for 2.0.1.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

- `package.json`, `package-lock.json`, `CHANGELOG.md`. No change to the code.
- The workflow `Create Release & Package VSIX` publishes the release on GitHub after the merge.
