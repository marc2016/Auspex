# sidebar-views Specification

## Purpose

Defines which views the Auspex sidebar offers, what each shows for the whole workspace and for a selected element, and how their titles, empty states and title-bar actions behave.

## Requirements

### Requirement: Three sidebar views
The Auspex view container SHALL offer exactly three views, in this order: "Workspace", "Selection" and "Calls". View titles SHALL NOT repeat the product name.

#### Scenario: Fresh installation
- **WHEN** the user opens the Auspex view container for the first time
- **THEN** it lists the views Workspace, Selection and Calls, and no title contains "Auspex"

### Requirement: Workspace view
The Workspace view SHALL show, for the current analysis scope, the scope selection, the overall Code Health score, the totals for lines of code, files, commits and authors, and the list of hotspots. The totals SHALL appear once, in one compact block.

#### Scenario: After a scan
- **GIVEN** a finished scan of a workspace with 237 files and 20 hotspots
- **WHEN** the Workspace view is visible
- **THEN** it shows the scope selection, the Code Health score, the four totals and the 20 hotspots

#### Scenario: Before the first scan
- **GIVEN** no analysis result exists
- **WHEN** the Workspace view is visible
- **THEN** it shows a short hint and an action to start the scan, and no empty figures

#### Scenario: Changing the scope
- **WHEN** the user switches the scope from "All" to "Worktree"
- **THEN** the score, the totals and the hotspot list reflect the worktree scope

### Requirement: Dense hotspot list
Each hotspot SHALL occupy one line showing its rank, file name, a churn bar and its Code Health value. The list SHALL mark the hotspot that is currently selected. A churn bar SHALL use the alarm colour only for churn of 50 % or more.

#### Scenario: Selecting a hotspot
- **WHEN** the user clicks a hotspot line
- **THEN** that file becomes the selection, the line is marked, and the file opens in the editor

#### Scenario: File without a health value
- **GIVEN** a hotspot that is not source code, such as `package.json`
- **WHEN** the list shows it
- **THEN** its health column shows a dash instead of a number

#### Scenario: Low churn
- **GIVEN** a hotspot with 7 % churn
- **WHEN** the list shows it
- **THEN** its churn bar is not drawn in the alarm colour

### Requirement: Selection view with tabs
The Selection view SHALL show the selected element once at the top, with its name and path, followed by the tabs Details, Health, Coupling and Knowledge. Each tab SHALL show that aspect of the selection without repeating the element header, and its label SHALL carry the aspect's key figure where one exists.

#### Scenario: File selected
- **GIVEN** the user selects `src/extension.ts`
- **WHEN** the Selection view is visible
- **THEN** the header names `extension.ts` exactly once and the four tabs are offered

#### Scenario: Key figures on the tabs
- **GIVEN** a selected file with Code Health 1.0, 15 coupled files and a main author share of 94 %
- **WHEN** the Selection view is visible
- **THEN** the tab labels read Health 1.0, Coupling 15 and Knowledge 94%

#### Scenario: Switching tabs
- **WHEN** the user switches from Details to Coupling
- **THEN** the coupled files of the selection are shown and the header stays in place

#### Scenario: Tab is kept
- **GIVEN** the Coupling tab is active
- **WHEN** the user selects another file
- **THEN** the Coupling tab stays active and shows the new file

#### Scenario: Clearing the selection
- **WHEN** the user clears the selection in the header
- **THEN** the view returns to its workspace-wide content

### Requirement: Selection view without a selection
Without a selection the Selection view SHALL keep its four tabs and show workspace-wide content: the project-wide coupling pairs on Coupling, the knowledge distribution on Knowledge, and on Details and Health a single short hint how to select an element. It SHALL NOT repeat the totals of the Workspace view.

#### Scenario: Nothing selected, Coupling tab
- **GIVEN** nothing is selected
- **WHEN** the user opens the Coupling tab
- **THEN** the project-wide coupling pairs are listed

#### Scenario: Nothing selected, Details tab
- **GIVEN** nothing is selected
- **WHEN** the user opens the Details tab
- **THEN** one hint explains how to select an element, without key-figure cards or explanation cards

### Requirement: Result in the title line
The Selection view SHALL state its subject in its title line: the name of the selected element and its Code Health value where it has one, or nothing when no element is selected. The Workspace view SHALL state the totals for lines of code and files in its title line.

#### Scenario: Collapsed Selection view
- **GIVEN** `extension.ts` with Code Health 1.0 is selected and the Selection view is collapsed
- **WHEN** the user looks at the view list
- **THEN** the title line of Selection reads `extension.ts · 1.0`

#### Scenario: Selection cleared
- **WHEN** the selection is cleared
- **THEN** the title line of Selection carries no description

### Requirement: Title-bar actions appear once
Opening the treemap, rescanning and opening the help SHALL be offered in the title bar of the Workspace view only. Opening the selected file and toggling Code Health in the editor SHALL be offered in the title bar of the Selection view only; opening the file SHALL be offered only while an element is selected.

#### Scenario: No selection
- **GIVEN** nothing is selected
- **WHEN** the user looks at the title bar of the Selection view
- **THEN** it offers the editor health toggle and not "open file"

### Requirement: Revealing the right tab
An action that asks for a specific aspect of an element SHALL reveal the Selection view with the matching tab. The command "Focus Details View" SHALL reveal the Selection view.

#### Scenario: Health CodeLens
- **WHEN** the user activates the Code Health CodeLens above a function
- **THEN** the Selection view is revealed and shows the Health tab

#### Scenario: Element chosen in the treemap
- **WHEN** the user clicks a file in the treemap
- **THEN** the file becomes the selection and the Selection view keeps its active tab
