# Change Log

All notable changes to the **Auspex** extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

---

## [2.0.1] - 2026-12-25

### Changed
- **New logo**: an A with a bird of prey as its crossbar replaces the four tiles, in the Marketplace, the activity bar and on the website. The treemap toolbar, the guide, the editor tabs of Auspex and the status bar show it as well.

---

## [2.0.0] - 2026-12-25

### Changed
- **Sidebar restructured into three views (breaking)**:
  - The seven sidebar views are replaced by **Workspace**, **Selection** and **Calls**. The view ids `auspex.overviewView`, `auspex.sidebarView`, `auspex.detailsView`, `auspex.healthView`, `auspex.couplingView` and `auspex.knowledgeView` are gone; a layout arranged for them is not carried over.
  - **Workspace** combines the analysis scope, compact key figures and the hotspot list. Hotspots are one-line rows with rank, churn bar and Code Health; the churn bar is red only from 50 % churn.
  - **Selection** shows the selected element once, then the tabs Details, Health, Coupling and Knowledge with the key figure on each tab. Clearing the selection or picking a coupled file now applies to the whole sidebar.
  - View titles no longer repeat "Auspex", collapsed views state their content in the title line, and each title-bar action appears in one view only.
  - Views without a selection show one hint instead of key-figure and explanation cards.
  - The Code Health CodeLens opens the Health tab.
- **Dependencies**: `simple-git` 4 and current build and test tools fix the known vulnerabilities `npm audit` reported for the extension. Git now runs without the `GIT_*`, `EDITOR` and `PAGER` environment variables VS Code was started with.
- **Package**: the extension no longer ships files that only serve its development, such as `openspec/` and `.claude/`.

### Fixed
- **Commit diffs**: file versions are read from Git only for valid commit hashes.
- **Coupling graph**: opening it with German as the language no longer crashes the view.
- **Treemap**: selecting a file highlights the files coupled to it again, with their coupling percentage.
- **Treemap texts**: the Code Health legend names the middle range and gives the ranges that match the colors (healthy from 9), and the German tooltip no longer shows "undefined" for files with several coupling partners.

---

## [1.9.0] - 2026-11-20

### Added
- **Call Diagram detail levels**:
  - New detail level in every call diagram tab: **Functions** (as before), **Classes** or **Files**. At the class and file levels, classes or files are the boxes and all calls between two boxes are combined into one edge labeled with the number of calls (drawn as inferred only when all of its calls are inferred).
  - Functions of a file outside any class form one box per file at the class level.
  - Dependency cycles between classes or files are marked in red; the toolbar counts them and steps from cycle to cycle, fitting the view to each one. Cycles follow the "hide inferred edges" filter.
  - Folder restriction, focus mode, filters, selection (also of files and classes in the other Auspex views), double-click and the live location marker work at every level.

### Changed
- **Call diagram loading indicator**: while a call diagram loads, the canvas shows a spinner with the current step (1 of 3: waiting for the analysis, building the structure, computing the layout), the number of functions and the elapsed time, instead of a small text in the toolbar. Focus tabs waiting for workspace data show it too. During a re-layout the previous diagram stays visible, dimmed and still pannable; the indicator appears after 0.3 s, so fast updates do not flash. The "no functions" and "layout failed" messages are shown centered in the canvas.

### Fixed
- **Call diagram**: choosing, changing or clearing the folder restriction fits the view to the new diagram (a small folder no longer appears as tiny boxes in a corner). New analysis results still keep the viewport.
- **Call diagram**: a layout that finishes while the tab has no size (for example in a background tab) is no longer fitted to zoom 0; the fit runs as soon as the canvas has a size.
- **Call diagram**: a folder restriction or focus without any functions shows the empty message instead of an empty canvas.

---

## [1.8.0] - 2026-11-15

### Added
- **String References in XML Files**:
  - Function names passed as string arguments (`onClick="invoke('Cart.save')"`) become callers; without configuration only if the name matches exactly one function (*inferred*).
  - New rule property `dispatchers` (e.g. `["invoke", "App.call"]`): string arguments of these functions resolve like written references (*certain* if unique) and unresolved ones are reported.
  - The **Auspex** output channel lists the carrier functions of string references with counts, marking configured dispatchers.

---

## [1.7.2] - 2026-11-10

### Added
- **Live Calls and Pin**:
  - Live mode (`auspex.calls.liveMode`, on by default; toggle in the Calls view title bar or `auspex.toggleLiveCalls`): the Calls view and call diagram tabs follow the function at the text cursor (innermost function, debounced, matched by name so unsaved line shifts do not matter; new unsaved functions show a "save to analyze" hint).
  - Pin for the Calls view (title bar) and per call diagram tab (focus bar/toolbar): pinned targets keep their content; the function at the cursor is still marked (location icon in the Calls view, dashed outline in the diagram, panned into view only when off-screen). A pinned focus shows "outside the diagram" with **Focus here**.
  - Unpinned focus diagrams re-focus on the cursor function with the same depths; workspace/folder diagrams mark and scroll to it.

### Changed
- Switching the active editor no longer replaces the function in the Calls view with the file (the view keeps its function).

---

## [1.7.1] - 2026-11-09

### Added
- **Constructor Function Detection (JavaScript)**:
  - Functions that assign methods to `this` (`this.add = function`, `this.total = () => {}`, `this.load = async function`) are recognized as **Constructor** containers, regardless of the capitalization of their name, including constructors inside AMD `define()` and IIFE modules.
  - Aliases of `this` (`var self = this; self.remove = function`) are supported, also inside anonymous callbacks.
  - Constructor methods appear directly under the constructor in the treemap with their own LOC, Code Health, gutter decorations and CodeLens; the constructor body is shown as `Name()`.
  - Private helpers (function declarations inside the constructor) stay nested; `this` inside anonymous callbacks is not attributed to the enclosing function.
- **Call Hierarchy**:
  - New **Calls** sidebar view with incoming and outgoing call trees for the selected function, annotated with Code Health, churn and LOC; recursive calls are marked.
  - Call count CodeLens above functions (`N callers | M calls`) opening the Calls view (`auspex.showCalls`).
  - Auspex call resolution for JavaScript/TypeScript (same-file calls, `this`/`self` calls, AMD `define()` dependencies, name-based matches marked as *inferred*), computed during the scan and updated on save.
  - Language server integration via the VS Code call hierarchy: on demand for the selected function, or for all functions in the background (`auspex.calls.languageServer`), cached per file.
- **Call Diagram**:
  - New editor tab `Auspex: Open Call Diagram` (several tabs possible) showing functions in nested frames for folders, namespaces, files and classes, with calls flowing top to bottom (layered ELK layout).
  - Color by churn or Code Health, inferred and XML references styled distinctly, out-of-scope calls as counts.
  - Zoom levels from frames with aggregated edges to labeled functions; selection highlights callers/callees, double-click opens the source.
  - Filters (hide inferred edges, hotspots only, folder) and automatic updates after scans and saves; layout computed in a Web Worker (new dependency `elkjs`).
  - Entry points: "Open call diagram for folder" in the details view.
  - **Focus mode**: show only the callers (upwards) and callees (downwards) of one function with separate depths (0-10 or all), "+N" markers for calls beyond the depth and a warning above 300 functions; started from the diagram, the Calls view, an "In diagram" CodeLens or the editor context menu (`auspex.focusInCallDiagram`).
- **References from XML Files**:
  - New setting `auspex.declarativeReferences` with rules for XML-based files of any extension (attributes, element text, file/function attribute pairs).
  - References (names, `Container.method`, JS expressions, file/function pairs) become callers in the Calls view and count towards the call CodeLens; ambiguous names are marked as inferred.
  - Rule warnings, per-rule counts and unresolved references are written to the new **Auspex** output channel after each scan.
  - Optional heuristic mode for unconfigured XML-like files (`auspex.declarativeReferences.heuristic`, off by default).

### Changed
- **More precise call resolution**: ES imports and `require` of relative modules, `new X()` and TypeScript type annotations are used to resolve calls as certain; built-in method names on objects of unknown type (`map.get()`, `list.push()`, ...) and ambiguous method names no longer create inferred edges, and in ES modules unimported names are not linked to other files. On Auspex itself, inferred edges dropped from 55 % to 4 %. Call counts in CodeLens and the Calls view become smaller but more reliable.
- **Treemap structure for constructor functions**: methods assigned to `this` were previously shown as nested helpers of the constructor body (`Cart > add()` under `Cart()`); they are now shown as `add()` directly under the `Cart` container. Code Health scores of affected files may change.
- **Versioned analysis cache**: cached file results and stored snapshots record the analyzer version. Results from an older version are re-analyzed automatically, so the first scan after updating re-parses all files.

---

## [1.6.1] - 2026-10-08

### Fixed
- **Function and class ranges**: the end of a function or class is detected correctly when it contains comments, strings, template literals or regular expressions with braces.
- **Navigation**: opening a function or class highlights its complete range, including the closing line, and centers it in the editor.
- **Editor decorations**: gutter icons and CodeLens follow the source while you type, save or switch editors.
- **Function detection**: function declarations that span several lines and typed arrow functions are recognized.

---

## [1.6.0] - 2026-09-17

### Added
- **Nested functions (JavaScript/TypeScript)**: functions inside other functions are recognized and shown with their own metrics.
- **Components and modules**: Code Health rates them as units of their own, including the finding *God Component*.

### Changed
- **Code Health of functions with nested functions**: the lines, complexity and nesting of inner functions no longer count towards the outer function. Scores of affected files may change.

---

## [1.5.0] - 2026-09-16

### Added
- **`.gitignore` support**: files ignored by Git are left out of the analysis. Can be turned off with the new setting `auspex.respectGitIgnore` (on by default).

---

## [1.4.0] - 2026-09-14

### Added
- **Author Alias & Contributor Consolidation**:
  - Interactive UI modal in the Knowledge Panel (`AuthorAliasModal`) to merge commits from different names or email addresses belonging to the same person.
  - Native Git `.mailmap` support with `--use-mailmap` and `%aN` log formatting.
  - Workspace configuration setting `auspex.authorAliases` for persistent local author mapping in `.vscode/settings.json`.
  - Flexible export target options: save alias groupings directly to VS Code Workspace settings or generate a standard `.mailmap` file in the repository root.
  - Automated re-scan on save to immediately update Truck Factor, monopoly files, and file ownership percentages.
  - Quick-manage shortcut buttons directly on author cards in the Knowledge overview.

### Changed
- **Modular AST Extraction Architecture**:
  - Re-architected parser into language-specific extractors (JavaScript, TypeScript, Python, generic brace syntax) managed by a unified `ExtractorRegistry`.
- **Editor Health Decorators & Spacing**:
  - Standardized visual spacing using non-breaking spaces in Code Health gutter badges and CodeLens annotations.

---

## [1.3.0] - 2026-09-14

### Added
- **Editor Code Health Decorators & CodeLens**:
  - In-editor gutter icons indicating function- and file-level Code Health scores and biomarkers.
  - CodeLens annotations positioned above function declarations showing Code Health and complexity metrics.
  - Toggle command `auspex.toggleEditorHealth` integrated into the editor title bar.
  - Configuration settings: `auspex.editorGutter.enabled`, `auspex.editorGutter.showHealthy`, and `auspex.codeLens.enabled`.
- **Scope Filtering (Worktree & Timeframes)**:
  - Filter analysis by uncommitted worktree changes or customizable timeframes.
- **System Map Visualization Enhancements**:
  - Tree compaction and label handling utilities for improved system architecture visualization.
- **Relative LOC Metrics**:
  - Relative LOC percentage calculations and tooltips across treemap nodes and inspector panels.

### Documentation
- Expanded README with visual feature previews and architectural descriptions.

---

## [1.2.0] - 2026-09-13

### Added
- **Knowledge Monopolies & Key Person Risk Analysis**:
  - Dedicated `KnowledgePanel` webview and `AuspexKnowledgeViewProvider` in the sidebar.
  - Truck Factor calculation (minimum developers owning >50% of the codebase).
  - Detection of monopoly files (≥75% ownership by a single developer) and high-risk hotspots.
  - Summary cards for key knowledge holders, owned files, and codebase share.
- **Reusable FileHeader Component**:
  - Unified header component across panels providing breadcrumb navigation, status indicators, and Jump-to-Code actions.

### Performance
- **Incremental Caching & Data Caps**:
  - Disk-backed file cache for incremental AST parsing.
  - Configurable `auspex.maxCommits` parameter to limit Git history traversal in large repositories.

---

## [1.1.0] - 2026-09-11

### Added
- **Temporal Coupling Analysis & Graph Visualization**:
  - Analysis of files frequently modified together across Git commits.
  - Interactive force-directed `CouplingGraphViewer` and dedicated `CouplingPanel` sidebar view.
  - Configurable coupling threshold filter and partner node jump navigation.
- **Code Health Biomarker Analysis**:
  - 1.0 to 10.0 Code Health score based on complexity biomarkers (Complex Method, Bumpy Road, Brain Method, Deep Nesting).
  - Dedicated `HealthViewProvider` sidebar and health heatmap coloring in treemap.
- **Contributors & Git History in Details Panel**:
  - Integrated contributor statistics and commit history timeline in `TreemapDetailsPanel`.
- **Dynamic Timeframe Filtering**:
  - Timeframe filter selector (`7d`, `14d`, `30d`, `90d`, `180d`, `1y`, `All`) with recursive tree aggregation.

---

## [1.0.0] - 2026-09-10

### Added
- **Interactive Treemap Visualization**:
  - Hierarchical zoom from folder level down to individual files, classes, and methods.
  - Sizing dimensions: Lines of Code (LOC), Git Commits, Bugfixes, and Added Lines.
  - Multi-dimensional heatmaps: Defect Hotspot (Defect ratio × Churn), Git Churn, Code Growth, and Recency/Freshness.
  - Breadcrumb navigation and Top-N item limit filter (Top 50, Top 100, Top 200, Top 500, All).
  - Source code only toggle to filter non-programming assets.
- **Dynamic Timeframe Filtering**:
  - Live timeframe selection for `All time`, `1 week`, `1 month`, `6 months`, `1 year`, and `2 years`.
  - Automatic churn score and hotspot re-normalization within the selected time window.
  - Synchronized live metric updates between Treemap and Details sidebar.
- **Editor Navigation & Git Diff Inspection**:
  - Direct Jump-to-Code from Treemap to exact file lines in VS Code.
  - Interactive commit history panel with author information and timestamps.
  - Single commit diff viewer opening natively in VS Code.
  - "Set as Base" workflow for side-by-side Git diff comparison between any two commits.
  - Quick filter for bugfix commits.
- **Optional Read-Only Jira Integration**:
  - Automatic detection of Jira ticket keys (`PROJ-123`) in Git commit messages.
  - Secure API token storage via VS Code `SecretStorage` (OS Keychain).
  - REST client with automatic bug/defect classification to enrich hotspot metrics.
  - Clickable Jira ticket badges in the commit details panel opening directly in the browser.
  - In-memory and disk caching (`.auspex/jira_cache.json`) for offline performance.
- **Activity Bar & Sidebar Overview**:
  - Dedicated Auspex Activity Bar icon and navigation container.
  - Sidebar overview listing top defect hotspots, total files, and workspace LOC.
  - Rescan and documentation trigger buttons.
- **Bilingual Interface**:
  - Complete English and German localization for all webviews, menus, tooltips, and settings.
- **CI/CD & Packaging**:
  - Automated GitHub Actions workflows for continuous integration and automated VSIX release packaging.
  - Interactive `./release.sh` release manager for version bumping, tagging, and publishing.

---

## [0.2.0] - 2026-09-09

### Added
- Initial standalone VS Code extension architecture.
- Core pipeline integrating Babel AST parsing and `simple-git` churn extraction.
- ECharts treemap integration with dark and light theme responsiveness.
