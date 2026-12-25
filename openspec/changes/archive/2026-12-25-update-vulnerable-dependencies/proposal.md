# Proposal

Issue: #6

## Why

`npm audit` reports 29 vulnerabilities on v1.9.0 (5 critical, 14 high, 10 moderate). Only `simple-git` is part of the extension; the others are build and test tools.

## What Changes

- `simple-git` goes from 3 to 4. None of its reported vulnerabilities is reachable through Auspex as far as the code shows (see the design), but the extension ships it.
- `vitest` goes from 2 to 4, `@vscode/vsce` from 3 to 4 and `esbuild` from 0.24 to 0.28. `vite` stays on 6 with the fixed release. Transitive packages are updated in the lock file.
- CI, the release workflow and the README use Node.js 22, which `@vscode/vsce` 4 needs. Node.js 20 has reached its end of life.
- Test mocks that are called with `new` become functions, as Vitest 4 requires.
- A new test runs the Git access against a real repository; until now every test mocked `simple-git`.

Two moderate entries remain: `minimatch` 10 inside `@vscode/vsce`, for which no fixed release of `vsce` exists. It only matches the patterns of this repository's own `.vscodeignore` while packaging.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

- `package.json`, `package-lock.json`, `.github/workflows/ci.yml`, `.github/workflows/release.yml`, `README.md`, `CHANGELOG.md`
- Tests only; no source file of the extension changes
- Git runs without `GIT_*`, `EDITOR`, `VISUAL` and `PAGER` variables inherited from VS Code
