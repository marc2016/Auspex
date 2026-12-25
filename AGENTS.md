# Working on Auspex

Several AI agent sessions can work on Auspex at the same time. The to-do list is kept in
[GitHub Issues](https://github.com/marc2016/auspex/issues), so that everyone sees
at once who works on what, independent of branches.

## The to-do list

Each task is one issue. Its state is shown by labels:

| State       | How it shows                                                  |
| ----------- | ------------------------------------------------------------- |
| Open        | Label `status: open`, nobody assigned                         |
| In progress | Label `status: in progress`, the person assigned              |
| In review   | Label `status: in review`, set when a PR that closes it opens |
| Done        | Issue closed, normally by the pull request                    |

Every issue also has one area label:

| Label            | Covers                                                |
| ---------------- | ----------------------------------------------------- |
| `area: analysis` | Scanning, metrics, call resolution, Jira              |
| `area: views`    | Sidebar, treemap, diagrams and other views            |
| `area: release`  | CI, packaging, publishing, process                    |

Bugs additionally get `bug`.

### The project board

The project board is optional; the labels work without it. The workflow
[`Issue status`](.github/workflows/issue-status.yml) keeps the Status field of the GitHub Projects board in step with the labels: Todo, In Progress, In Review and
Done. The labels lead and the board follows, so change the label, not the card; a card
moved by hand goes back on the next change of its issue. New issues are added to the
board on their own. A pull request that says `Closes #<n>` sets `status: in review` while
it is open and not a draft, and sets `status: in progress` again if it is closed without
merging. This works for pull requests from branches of this repository; for one
from a fork, set the labels by hand.

One-time setup by the board's owner:

1. Add an option `In Review` to the board's Status field (next to Todo, In Progress
   and Done).
2. Create a token that may read and write Projects (fine-grained: account permission
   Projects, read and write; classic: scope `project`) and store it as the repository
   secret `PROJECT_TOKEN`.
3. Store the board's address, such as `https://github.com/users/marc2016/projects/1`,
   as the repository variable `PROJECT_URL`.
4. Start the workflow `Issue status` by hand once, to put every issue on the board. The
   run also corrects the labels of older issues: an open issue without a status label
   gets `status: open`, and one that an open pull request closes gets `status: in review`.

Without the secret or the variable the labels are still kept, and each run says what
is missing.

## Rules for agents

Follow these steps for every task that changes the code or the documentation. Skip
them only for questions, reviews and other work that changes nothing.

1. **Look before you start.** Search the open issues for the task:
   `gh api -X GET search/issues -f q='repo:marc2016/auspex is:issue is:open <words>'`
   or list them with `gh api 'repos/marc2016/auspex/issues?state=open&per_page=100'`.
2. **If someone already works on it** (label `status: in progress` or `status: in review`), stop and tell the
   user who is assigned and which branch or pull request is linked. Do not work on it
   in parallel unless the user says so.
3. **If no issue exists, create one** with a short English title, a sentence or two on
   what and why, an area label and `status: open`. People filing in the browser use the
   _Task_ or _Bug_ form, which sets `status: open`; they add the area label afterwards.
4. **Mark it as in progress** when you start: replace `status: open` with
   `status: in progress`, assign the user, and comment with the branch you work on.
   The user's GitHub login is the one the session acts as: `gh api user --jq .login`.
   ```bash
   gh api -X DELETE 'repos/marc2016/auspex/issues/<n>/labels/status:%20open'
   gh api repos/marc2016/auspex/issues/<n>/labels -f 'labels[]=status: in progress'
   gh api repos/marc2016/auspex/issues/<n>/assignees -f 'assignees[]=<login>'
   ```
   Work on one branch per issue, made from the latest `main` and named after the issue:
   `<n>-<issue title in kebab case>`, for example `6-export-the-treemap`. Do not use a name
   made up for the session, such as `claude/project-thread-…`; if your environment
   prescribes one, ask the user before you push.
5. **Link the work.** Commit messages and the pull request reference the issue, and the
   pull request says `Closes #<n>`, so that the merge closes it. A commit message is a
   short English summary that ends with the issue, for example
   `Propose exporting the treemap (#6)`.
6. **If you stop without finishing**, leave a comment with what is done and what is
   missing, and set the label back to `status: open` if nobody continues.
7. **New ideas** that come up along the way become new issues with `status: open`,
   instead of being done on the side.

## Issues and OpenSpec

Every task is done as an OpenSpec change in [`openspec/`](openspec/), and every change
belongs to an issue. The issue says who works on what; the change holds the proposal,
the design and the tasks.

| OpenSpec step                    | What happens to the issue                                                                           |
| -------------------------------- | --------------------------------------------------------------------------------------------------- |
| Before `openspec-propose`        | Find or create the issue (steps 1 to 3 above)                                                       |
| `openspec-propose`               | Set `status: in progress`, assign the user, comment with a link to the change folder and the branch |
| Proposal                         | Names the issue as `Issue: #<n>` in its first ten lines; CI checks it                               |
| `openspec-apply-change`          | Commits reference `#<n>`                                                                            |
| `openspec-archive-change` and PR | The pull request says `Closes #<n>`; the merge closes it                                            |

One issue is one change. If a proposal turns out to cover several issues, name all of
them in the proposal and close each in the pull request.

### How the two point to each other

| Direction       | Where                                      | Form                                                   |
| --------------- | ------------------------------------------ | ------------------------------------------------------ |
| Change → issue  | `proposal.md`, within its first ten lines  | `Issue: #<n>`, several as `Issue: #<n>, #<m>`          |
| Issue → change  | Comment on the issue at `openspec-propose` | Link to the change folder on its branch, see below     |
| Issue → archive | Pull request description                   | `Closes #<n>` (or `Fixes`, `Resolves`) for every issue |

The comment at `openspec-propose` links the folder, so that the issue leads to the plan
while the work is still open:

```bash
gh api repos/marc2016/auspex/issues/<n>/comments -f body='Started as the OpenSpec change [`<name>`](https://github.com/marc2016/auspex/tree/<branch>/openspec/changes/<name>) on branch `<branch>`.'
```

After the merge, the issue shows the pull request that closed it, and that pull request
holds the archived change under `openspec/changes/archive/`.

### The check

The `OpenSpec` workflow ([`.github/workflows/openspec.yml`](.github/workflows/openspec.yml))
runs [`scripts/check-openspec-issues.sh`](scripts/check-openspec-issues.sh) on every push
and pull request, and again when a pull request description is edited. It fails when

- an active change in `openspec/changes/` names no issue in the first ten lines of its
  proposal, or names a number that is not an issue of the repository,
- a pull request archives a change and its description does not close that change's
  issues.

Changes archived before this convention have no issue and are not checked. Run the same
check locally before pushing:

```bash
scripts/check-openspec-issues.sh                      # active changes, issues looked up with gh
scripts/check-openspec-issues.sh --offline            # without looking the issues up
scripts/check-openspec-issues.sh --base origin/main --body-file pr-body.md   # as on a pull request
```
