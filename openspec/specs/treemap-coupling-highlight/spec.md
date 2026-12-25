# treemap-coupling-highlight Specification

## Purpose

Defines how the treemap points out files that often change together with the selected file.

## Requirements

### Requirement: Highlight files coupled to the selection
The system SHALL highlight, in the treemap, every shown file that is temporally coupled to the selected file, and show the coupling degree on tiles with enough space for it.

#### Scenario: File with coupled partners selected
- **GIVEN** `a.ts` is coupled to `b.ts` with a degree of 75 % and not coupled to `c.ts`
- **WHEN** the user selects `a.ts` in the treemap
- **THEN** `b.ts` is outlined, stays at full opacity and shows 75 %, and `c.ts` is dimmed
