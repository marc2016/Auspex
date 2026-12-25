# Proposal

Issue: #7

## Why

`CHANGELOG.md` ends at 1.4.0, although releases up to 1.9.0 are out. Entries of released versions are still listed under "Unreleased", and nothing was written for 1.5.0 to 1.6.1. The release script commits the changelog but leaves the entries where they are.

## What Changes

- The entries under "Unreleased" move to the release that contains them, as the Git history shows.
- New short sections describe 1.5.0, 1.6.0 and 1.6.1, based on their commits.
- 1.7.0 was never tagged or published and has the same content as 1.7.1, so it gets no section.
- `release.sh` moves the entries under "Unreleased" to the new version.

## Capabilities

### New Capabilities

- `release-notes`

### Modified Capabilities

None.

## Impact

- `CHANGELOG.md`, `release.sh`
