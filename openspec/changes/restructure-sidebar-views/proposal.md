# Proposal

Issue: #1

## Why

The Auspex sidebar stacks seven equal views that all start expanded, so each gets about 100 px of a 900 px window and only one of 20 hotspots is visible. Workspace-level and selection-level views are not told apart, and the same data repeats: the selected file header appears five times, LOC, file count and health in up to four views.

## What Changes

The work lands in two steps. Step 1 is useful on its own and is kept by step 2.

**Step 1 – tidy up**

- View titles no longer repeat "Auspex" (the container is already called Auspex).
- Views that show a selection report their result in the title line (view description), so a collapsed view still says what it holds.
- The overview shows its key figures as one compact block instead of five cards.
- Hotspots become a dense one-line list with rank, churn bar and Code Health value.
- Views without a selection show one short hint instead of KPI cards and explanation cards.

**Step 2 – two levels**

- **BREAKING** The seven views are replaced by three: **Workspace** (analysis scope, key figures, hotspot list), **Selection** (one header for the selected element, then the tabs Details, Health, Coupling and Knowledge) and **Calls** (unchanged). The view ids `auspex.overviewView`, `auspex.sidebarView`, `auspex.detailsView`, `auspex.healthView`, `auspex.couplingView` and `auspex.knowledgeView` disappear; a layout the user arranged for them is lost.
- Without a selection, the Selection view shows the workspace-wide content of each tab, so the project-wide coupling and knowledge summaries stay reachable.
- Title-bar actions appear once: treemap, rescan and help on Workspace; open file and the editor health toggle on Selection.

## Capabilities

### New Capabilities
- `sidebar-views`: Which views the Auspex sidebar offers, what each one shows for the workspace and for a selection, and how titles, empty states and title-bar actions behave.

### Modified Capabilities

None. The Calls view (`call-hierarchy-view`) keeps its requirements.

## Impact

- `package.json`, `package.nls.json`, `package.nls.de.json`: views, titles, `view/title` menus.
- `src/providers/`: `OverviewProvider` and `SidebarProvider` merge into a workspace provider; `DetailsViewProvider`, `HealthViewProvider`, `CouplingViewProvider` and `KnowledgeViewProvider` merge into a selection provider.
- `src/extension.ts`: provider registration, selection distribution, `auspex.focusDetailsView`.
- `webview/src/App.tsx` and the panels `TreemapDetailsPanel`, `CouplingPanel`, `KnowledgePanel`: a selection mode with one header and tabs.
- `src/i18n.ts`, `webview/src/i18n.ts`, tests under `test/`, `README.md`, `CHANGELOG.md`.
