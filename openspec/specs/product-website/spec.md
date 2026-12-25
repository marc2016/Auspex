# product-website Specification

## Purpose
Defines what the public product website of Auspex offers its visitors, and how changes to it are published.

## Requirements

### Requirement: Explain and offer the extension
The website SHALL state what Auspex does, show its views, and link to its Marketplace page and the latest release, with installation steps.

#### Scenario: Visitor wants to install Auspex
- **WHEN** a visitor follows the main link
- **THEN** the Marketplace page of Auspex opens, and the website also lists the steps to install the file from the latest GitHub release

### Requirement: Interactive treemap
The website SHALL show a treemap of real files sized by lines of code, which the visitor can color by complexity, by changes, or by both, and which names the figures of a file on request.

#### Scenario: Change the coloring
- **WHEN** a visitor selects "Changes"
- **THEN** the boxes are colored by how often the files were changed

#### Scenario: Look at one file
- **WHEN** a visitor points at or taps a box
- **THEN** the path, lines, commits and Code Health of the file are shown

### Requirement: Usable on phones
The website SHALL be readable without horizontal page scrolling from a width of 320 pixels.

#### Scenario: Open on a phone
- **WHEN** the website is opened at a width of 320 pixels
- **THEN** no content extends beyond the screen

### Requirement: No third-party requests
The website SHALL load all of its content from its own address and SHALL NOT track visitors.

#### Scenario: Load the page
- **WHEN** the website is loaded
- **THEN** the browser contacts no other host

### Requirement: Publish from main
Changes to the website on the main branch SHALL be published automatically.

#### Scenario: Merge a change
- **GIVEN** GitHub Pages is enabled with GitHub Actions as its source
- **WHEN** a change to the website is merged into main
- **THEN** the public website shows the change
