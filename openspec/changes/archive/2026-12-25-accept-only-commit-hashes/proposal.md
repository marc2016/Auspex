# Proposal

Issue: #24

## Why

The diff view reads file versions through `auspex-git:` addresses. The commit in the address was passed to Git without a check.

## What Changes

- Only full or abbreviated commit hashes are passed to Git. Any other value gives an empty document.
- Opening a commit diff with a value that is not a commit hash shows the existing error message.

## Capabilities

### New Capabilities

- `commit-diff-view`

### Modified Capabilities

None.

## Impact

- `src/utils/gitDiff.ts`, `test/gitDiff.test.ts`, `CHANGELOG.md`
- Diffs opened from the views work as before, because the views only use hashes from `git log`
