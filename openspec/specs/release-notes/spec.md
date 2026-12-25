# release-notes Specification

## Purpose

Defines how the changelog records what each release contains.

## Requirements

### Requirement: Changelog section for every release
The release script SHALL move the entries under "Unreleased" in the changelog to a section with the version and date of the new release, and leave an empty "Unreleased" section.

#### Scenario: New release
- **GIVEN** the changelog lists entries under "Unreleased"
- **WHEN** the release script prepares version 1.10.0
- **THEN** these entries are listed under 1.10.0 with the current date, and "Unreleased" is empty

#### Scenario: Section already written
- **GIVEN** the changelog already has a section for 1.10.0
- **WHEN** the release script prepares version 1.10.0
- **THEN** it leaves the changelog unchanged
