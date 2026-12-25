# Design

## Is Auspex exposed to the simple-git vulnerabilities?

Every reported one needs an attacker who controls the options, the configuration or the environment passed to `simple-git`. Auspex passes:

| Call | Arguments |
| --- | --- |
| `checkIsRepo`, `status` | none |
| `revparse`, `diff` | fixed |
| `raw(['log', …])` | fixed, plus the number `maxCommits` |
| `raw(['diff', …])`, `raw(['diff-tree', …])`, `raw(['rev-parse', …])` | commit hashes from the views, which come from `git log` |
| `show(['<ref>:<file>'])` | the same hashes and a path from the repository |

It never sets configuration and never calls `.env()`. The reported ways to run commands (configuration includes, trailer commands, abbreviated `--receive-pack`/`--exec`, the `VISUAL` variable) are therefore not reachable in normal use. This is based on reading the code and the advisory titles and release notes, not on trying exploits.

## Decisions

- **simple-git 4 without code changes.** Auspex already uses the named `simpleGit` export and no abbreviated options.
- **No `allowEnvironment`.** Version 4 removes `GIT_*`, `EDITOR` and `PAGER` from Git's environment. Auspex only reads from the workspace's repository, so it needs none of them. Someone who starts VS Code with `GIT_DIR` or `GIT_CONFIG_GLOBAL` set will notice that Auspex ignores it.
- **vitest 4, not 5.** Version 4.1.12 fixes everything reported.
- **vsce 4 with Node.js 22.** vsce 3 depends on `cheerio`, for which no fixed release exists, so staying on it leaves 12 entries, 8 of them high.
- **No override for `minimatch`.** Forcing version 11 into `vsce` would be ours to maintain, for a risk that needs a hostile `.vscodeignore` in this repository.
