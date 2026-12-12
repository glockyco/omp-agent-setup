# Spec Delta

## MODIFIED Requirements

### Requirement: Coordinated OpenSpec update artifacts

One npm dependency SHALL be the version-update target. Synchronization SHALL derive the reusable workflow and documented host-hook version mirrors from it and regenerate the OpenSpec skills. Checks SHALL reject stale, missing or ambiguous mirrors. The caller's manifest or a version input SHALL NOT select the shared validator's CLI. Renovate SHALL list newer OpenSpec releases on the Dependency Dashboard and require approval before opening a pull request.

#### Scenario: Update the canonical CLI pin

- **WHEN** the canonical npm version changes and synchronization runs
- **THEN** the workflow install mirror, both documented hook comparisons and diagnostics, and generated skills match that selection
- **AND** unrelated bytes remain unchanged

#### Scenario: A generated mirror drifts

- **WHEN** a mirror has another version or lacks a unique expected anchor
- **THEN** the native gate fails with the affected boundary identified
- **AND** malformed synchronization does not partially update other mirrors

#### Scenario: A new OpenSpec release appears

- **WHEN** Renovate finds a newer `@fission-ai/openspec` release
- **THEN** the Dependency Dashboard lists it separately from routine updates as pending approval
- **AND** Renovate opens no pull request without that approval and does not automatically merge an approved update
- **AND** the update happens only through the coordinated synchronization
