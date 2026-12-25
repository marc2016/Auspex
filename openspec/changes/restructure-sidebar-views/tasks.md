# Tasks

## 1. Step 1: tidy up the existing views

- [ ] 1.1 Drop "Auspex" from the view titles in `package.nls.json` and `package.nls.de.json` and from `viewTitles` in `src/i18n.ts`; verify `test/i18n.test.ts` passes with the new titles
- [ ] 1.2 Start the five selection views collapsed (`"visibility": "collapsed"` in `package.json`); verify the manifest still parses and the values are accepted by the `vscode` schema
- [ ] 1.3 Replace the five figure cards in `OverviewProvider` with one compact block (health score with bar, then LOC, files, commits, authors on one line) and the empty figures before the first scan with a hint and scan action; verify with updated `test/overviewProvider.test.ts`
- [ ] 1.4 Render hotspots in `SidebarProvider` as one-line rows (rank, name, churn bar with the 50 % / 20 % colour steps, health value or dash) and mark the selected row; verify with updated `test/sidebarProvider.test.ts`, including a 7 % row that is not in the alarm colour and a row without health
- [ ] 1.5 Add pure functions for the view descriptions (selection: `<name> · <health>`, workspace: `<LOC> LOC · <files>`) and set `view.description` in the providers on snapshot and selection changes; verify with unit tests for the functions and a provider test that the description follows the selection
- [ ] 1.6 Replace the empty states of the Details and Health modes in `webview/src/App.tsx` with one hint line each; verify with `test/panelsRender.test.ts` that no KPI or explanation card renders without a selection
- [ ] 1.7 Run `npm test` and `npm run build`; verify both succeed, then render the sidebar and compare it with the step 1 mockup

## 2. Step 2: Workspace view

- [ ] 2.1 Create `WorkspaceViewProvider` (`auspex.workspaceView`) from `OverviewProvider` and `SidebarProvider`: scope card, compact figures, dense hotspot list, messages `setScope`, `rescan`, `openTreemap`, `openHelp`, `openFile`; verify with a new `test/workspaceViewProvider.test.ts` covering scope change, hotspot click and the pre-scan hint
- [ ] 2.2 Remove `OverviewProvider`, `SidebarProvider` and their tests, moving `renderFileHeaderHtml` users to the new provider or deleting it if unused; verify `npx tsc --noEmit` reports no dangling imports

## 3. Step 2: Selection view

- [ ] 3.1 Add a `hideHeader` prop to `TreemapDetailsPanel`, `CouplingPanel` and `KnowledgePanel`; verify with `test/panelsRender.test.ts` that the file name renders once with the prop and that the treemap side panel is unchanged without it
- [ ] 3.2 Add the `SelectionView` component (header with four key figures, tab bar with counters, active panel, tab kept in webview state, `tab:set` message) and the `selection` mode in `App.tsx`; verify with render tests for a selected file, for no selection on each tab, and for tab switching
- [ ] 3.3 Create `SelectionViewProvider` (`auspex.selectionView`) handling the union of the four providers' messages and setting the description; verify with a new `test/selectionViewProvider.test.ts` covering `ready`, selection change, `clearSelection`, `saveAuthorAliases` and `revealTab`
- [ ] 3.4 Remove `DetailsViewProvider`, `HealthViewProvider`, `CouplingViewProvider`, `KnowledgeViewProvider` and their tests; verify `npx tsc --noEmit` passes

## 4. Step 2: wiring and manifest

- [ ] 4.1 Contribute the three views in `package.json` with titles in both `package.nls` files, and reduce the `view/title` menus so each action appears once; verify by a test that reads the manifest and asserts three views and no duplicated `view/title` command per view
- [ ] 4.2 Register the two new providers in `src/extension.ts`, distribute snapshot and selection to them, let `auspex.focusDetailsView` reveal the Selection view with an optional tab, and pass `health` from the Code Health CodeLens; verify with `test/healthCodeLens.test.ts` and `npx tsc --noEmit`
- [ ] 4.3 Update `README.md` (views section) and add the change, marked breaking, to `CHANGELOG.md`; verify the README names exactly the three views

## 5. Integration

- [ ] 5.1 Run `npm test` and `npm run build`; verify both succeed
- [ ] 5.2 Render the three views with the analysis of this repository, with and without a selection, and verify against the step 2 mockups that the file header appears once and all four tabs show content

## Workflow follow-up

- Open the pull request with `Closes #1`.
- Archive the change after review.
