# Spec Delta

## ADDED Requirements

### Requirement: Workbench writes follow the notes skill

Workbench tool actions that write to the vault SHALL be described as vault writes that follow `skill://notes`, including its backup, because they bypass the edit gate on `edit` and `write`.

#### Scenario: An agent adds a step through Workbench

- **WHEN** an agent adds a task to a vault item with the Workbench tool
- **THEN** it has read the notes skill before the write and backs up the vault after it

### Requirement: One vault backup procedure

Documents outside the notes skill, including the vault's conventions, the weekly review and workstation runbooks, SHALL link to the notes skill for backing up the vault instead of describing their own commit and push steps.

#### Scenario: Weekly review ends

- **WHEN** an agent finishes the weekly review
- **THEN** it backs up through the notes skill's procedure, not a copy in the review note
