# branding Specification

## Purpose
Defines where the Auspex logo is used and how it adapts to its surroundings.

## Requirements

### Requirement: One logo everywhere
The extension, its README and the website SHALL show the same logo, an A with a bird of prey as its crossbar.

#### Scenario: Find Auspex in the Marketplace and on the website
- **WHEN** a person opens the Marketplace page and the website
- **THEN** both show the same logo in the same colors

### Requirement: Activity bar icon follows the theme
The activity bar icon SHALL be a single-color version of the logo whose letter and bird stay distinguishable without color.

#### Scenario: Dark and light theme
- **WHEN** the activity bar is shown in a dark or a light theme
- **THEN** the icon takes the color of the theme and the bird is separated from the letter by a gap

### Requirement: Logo in the extension
The extension SHALL show the logo wherever it names itself with a symbol: in the treemap toolbar, at the top of the guide, on its editor tabs and in the status bar.

#### Scenario: Open a view of Auspex
- **WHEN** the treemap, the guide or a call diagram is opened
- **THEN** its editor tab shows the logo

#### Scenario: Status bar
- **WHEN** the status bar shows the Auspex entry
- **THEN** the entry starts with the single-color logo in the color of the status bar text
