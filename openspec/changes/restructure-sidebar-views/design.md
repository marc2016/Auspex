# Design

## Context

See proposal.md for the motivation. Today `package.json` contributes seven webview views. Two of them (`OverviewProvider`, `SidebarProvider`) build their HTML as strings in the extension host and replace `webview.html` on every change. The other five load the React bundle from `dist/webview` and pick a mode through `window.__AUSPEX_VIEW__`; `App.tsx` renders `TreemapDetailsPanel` (modes `details` and `health`), `CouplingPanel` or `KnowledgePanel`, each with its own `FileHeader`. `extension.ts` pushes the snapshot and the selection to every provider separately.

VS Code offers no API to collapse or expand a view, only `visibility` for the first layout and `WebviewView.show()`. A view's title line can carry a `description`.

## Goals / Non-Goals

**Goals:**
- Three views with one place per piece of information.
- Reuse the existing panels inside the Selection view instead of rewriting them.
- Step 1 changes survive step 2 unchanged (titles, dense list, compact figures, short empty states, descriptions).

**Non-Goals:**
- Changing what the Calls view shows or how live mode and pinning work.
- Changing metrics, thresholds or the treemap editor.
- Porting the Workspace view to React.

## Decisions

**1. The Workspace view stays an HTML-string view.** `OverviewProvider` and `SidebarProvider` merge into `WorkspaceViewProvider`, which renders scope card, compact figures and the dense hotspot list. Porting it to React would unify the two build styles, but brings no visible gain here and would put the scope controls, which work, at risk. Alternative considered: React port; left for a later change if the two styles keep diverging.

**2. One Selection provider, one React mode `selection`.** `SelectionViewProvider` replaces the four selection providers and handles the union of their messages (`openFile`, `openCommitDiff`, `clearSelection`, `openCallDiagram`, `openExternal`, `saveAuthorAliases`, `openTreemap`). `App.tsx` gets a `selection` mode that renders a new `SelectionView` component: header, tab bar, then the existing panel for the active tab. Alternative considered: keep four providers and only hide three of them; that keeps the duplicated header and message plumbing.

**3. Panels get a `hideHeader` prop.** `TreemapDetailsPanel`, `CouplingPanel` and `KnowledgePanel` keep their own `FileHeader` for the treemap side panel and skip it when `hideHeader` is set. `SelectionView` renders `FileHeader` once. The key figure of each aspect sits on its tab label (health score, number of coupled files, main author share) instead of in a separate row of cards, because the Details tab already shows LOC, commits and churn and a second row would repeat them. `TreemapDetailsPanel` additionally gets `detailsWithoutHealth`, so the Details tab leaves Code Health to the Health tab.

**4. Without a selection the Selection view shows workspace-wide tab content.** `CouplingPanel` and `KnowledgePanel` already render project-wide content for `node = null`, so the project-wide summaries need no new home. Details and Health show one hint line. Alternative considered: moving the project-wide summaries into the Workspace view; that would make Workspace long again and split coupling across two views.

**5. The active tab lives in the webview state** (`vscode.setState`), so it survives hiding the view and reloading the window. The extension host can request a tab with a `tab:set` message; `auspex.focusDetailsView` accepts an optional tab name, and the Code Health CodeLens passes `health`.

**6. Descriptions are set by the providers.** `SelectionViewProvider` sets `view.description` to `<name> · <health>` on every selection change and clears it without a selection; `WorkspaceViewProvider` sets `<LOC> LOC · <files>` after each snapshot. A pure function builds each string so it can be unit-tested.

**7. Step 1 is implemented on the existing seven views first** and committed on its own: titles in `package.nls*.json`, `visibility: collapsed` for the five selection views, descriptions, the compact figures and the dense list in the two HTML providers, and the short empty states in `App.tsx`. Step 2 then moves this markup into `WorkspaceViewProvider` rather than rewriting it. `visibility: collapsed` disappears again in step 2, where three views fit without it.

**8. Churn colour.** The dense list draws the churn bar in the alarm colour from 50 %, in the warning colour from 20 %, otherwise neutral. Today every churn value is red, which is why the colour carries no information.

## Risks / Trade-offs

- [Users lose a hand-arranged layout of the six removed view ids] → Named as BREAKING in the proposal and in the changelog; three views need little arranging.
- [Only one tab is visible at a time; Health and Coupling can no longer be read side by side] → The header carries the key figure of each aspect, and the treemap side panel still shows details and health together.
- [`retainContextWhenHidden` is not set, so a hidden Selection view reloads] → The provider re-sends `init`, snapshot and selection on `ready`, as the four providers do today; the tab comes from the webview state.
- [Provider tests are tied to the six old providers] → Each step replaces the tests of the providers it removes with tests of the merged provider in the same commit.

## Migration Plan

No data migration. The old view ids are removed from `package.json`; VS Code drops their stored layout silently. Rollback is reverting the step 2 commit, which leaves the step 1 state.
