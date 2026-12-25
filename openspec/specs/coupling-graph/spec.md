# coupling-graph Specification

## Purpose

Defines the controls of the coupling graph, which shows files that often change together.

## Requirements

### Requirement: Coupling threshold filter in every language
The system SHALL show the coupling graph with its minimum coupling filter and the labels of all threshold options in every supported interface language.

#### Scenario: Coupling graph opened in German
- **GIVEN** the interface language is German
- **WHEN** the user opens the coupling graph
- **THEN** the top bar shows the filter "Min. Kopplung:" with the options ≥ 20%, ≥ 30%, ≥ 50% and ≥ 70%
