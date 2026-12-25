# commit-diff-view Specification

## Purpose

Defines how file versions of a commit are read for the diff view.

## Requirements

### Requirement: Only commit hashes reach Git

The extension SHALL pass a commit to Git for the diff view only if it is a full or abbreviated hexadecimal commit hash.

#### Scenario: Valid hash

- **WHEN** a file version is requested for a commit hash
- **THEN** the content of the file at that commit is shown

#### Scenario: Anything else in the address

- **WHEN** a file version is requested for a value that is not a commit hash
- **THEN** the document is empty and Git is not run

#### Scenario: Diff for something that is not a hash

- **WHEN** a commit diff is requested with a commit or base commit that is not a commit hash
- **THEN** an error message is shown and Git is not run
