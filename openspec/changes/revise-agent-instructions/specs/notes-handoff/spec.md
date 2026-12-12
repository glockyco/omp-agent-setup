# Spec Delta

## ADDED Requirements

### Requirement: Workbench writes follow the notes skill

Workbench SHALL describe its `step`, `wait` and `log` tool calls and commands as vault writes. Agents SHALL follow `skill://notes` for the changes they start and back up their finished changes. These paths bypass the structured `edit` and `write` gate, so the description SHALL distinguish them from reading an item and changing the session link.

#### Scenario: An agent adds a step through Workbench

- **WHEN** an agent adds a task to a vault item with the Workbench tool
- **THEN** it has read the notes skill before the write and backs up the vault after it

### Requirement: Read models and collection

Workbench SHALL distinguish read-only model calls from explicit collection, including `api.refresh()`, because collection can move finished tasks on the desktop configured as `finishedTasksDevice`. An agent doing read-only work SHALL use the model without asking for a collection that can change notes.

#### Scenario: Preparing the weekly review on the task-history desktop

- **WHEN** an agent prepares the weekly review on the desktop that moves finished tasks
- **THEN** it reads the review model without asking for a collection or moving tasks

### Requirement: One vault backup procedure

Documents outside the notes skill, including the vault's conventions, the weekly review and workstation runbooks, SHALL link to the notes skill for backing up the vault instead of describing their own commit and push steps.

#### Scenario: Weekly review ends

- **WHEN** an agent finishes the weekly review
- **THEN** it backs up through the notes skill's procedure, not a copy in the review note
