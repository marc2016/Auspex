## ADDED Requirements

### Requirement: Type check in CI
The CI workflow SHALL check the types of the extension, the webview and the tests, and fail on any type error.

#### Scenario: Missing translation key
- **GIVEN** the webview reads a text that is defined in only one language
- **WHEN** CI runs for the change
- **THEN** the type check fails and names the missing key
