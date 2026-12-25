# treemap-texts Specification

## Purpose

Defines the texts of the treemap legend and tooltip.

## Requirements

### Requirement: Complete texts in the treemap
The system SHALL name every range of the Code Health legend and every value of the tooltip in the treemap in each supported interface language.

#### Scenario: Code Health legend
- **WHEN** the treemap is colored by Code Health
- **THEN** the legend names all three ranges with the scores their colors stand for: below 6, 6 to 8.9, and 9 to 10, in German "Ungesund", "Problematisch" and "Gesund"

#### Scenario: Several coupling partners
- **GIVEN** the interface language is German and a file has two coupling partners
- **WHEN** the user hovers over the file
- **THEN** the tooltip shows "2 Partner"
