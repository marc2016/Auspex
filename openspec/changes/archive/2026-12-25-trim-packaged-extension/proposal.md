# Proposal

Issue: #18

## Why

The VSIX ships files that only serve development: `.claude/`, `openspec/` and `release.sh`, together 116 of its 141 files. `.vscodeignore` lists what to leave out, so every new development file or folder ends up in the package until someone notices.

## What Changes

- `.vscodeignore` ignores everything and names what belongs in the package: `dist/`, `assets/`, `package.json`, the `package.nls` files, README, changelog and license.
- New development files stay out of the package without further changes. In return, a new file the extension needs at runtime outside `dist/` and `assets/` has to be added to the list; a comment in the file says so.

The alternative, three more ignore entries, would fix today's package only.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The extension behaves as before.

## Impact

- `.vscodeignore`, `CHANGELOG.md`
- The packages built by CI and by the release workflow
