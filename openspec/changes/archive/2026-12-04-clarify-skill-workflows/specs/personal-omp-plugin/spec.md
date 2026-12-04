## ADDED Requirements

### Requirement: Notes and review access boundaries

The notes skill SHALL give vault conventions and its access, edit and backup rules precedence over generic Obsidian skills for this vault. It SHALL defer query details to the running OMP operation reference instead of inventorying operations. The weekly review skill SHALL distinguish reading the Workbench review model from having the controls to perform its actions.

#### Scenario: The review model is readable but actions are unavailable

- **WHEN** the agent can read the Workbench model but cannot carry out a review action
- **THEN** it prepares proposals from the model and hands unapplied accepted actions to the person with their Workbench controls instead of emulating them with direct file edits or marking review complete

### Requirement: Cross-host workflow preflight

The Tern skill SHALL distinguish SSH reachability, Tern daemon availability and local input file access. It SHALL document a Windows-compatible transfer that does not require the native SSH client to resolve a Git Bash temporary path. The finances skill SHALL verify the private checkout's repository identity and direct agents to use the Mac checkout through Tern when no verified local checkout is available.

#### Scenario: The private finance workspace is not on the current host

- **WHEN** there is no verified local checkout of the private finance workspace
- **THEN** the skill directs the agent to verify the Mac checkout before using it through Tern
- **AND** it does not substitute the neighboring YNAB repository

## MODIFIED Requirements

### Requirement: Notes vault skills

The plugin SHALL ship `notes` and `weekly-review` for the Obsidian vault `notes`. The notes skill SHALL require reading the vault conventions before edits, explain how to reach and safely back up the vault, and link Workbench's README agent section. Weekly review SHALL point to the vault checklist and the notes skill's backup procedure. Neither skill SHALL restate vault conventions or the review checklist.

#### Scenario: Discover the skills

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `notes` and `weekly-review` skills are discoverable

#### Scenario: Change a convention

- **WHEN** a convention changes in the vault's conventions note
- **THEN** agents follow the changed convention without a plugin release

#### Scenario: Read the review model

- **WHEN** a review needs data from Workbench
- **THEN** the notes skill directs the agent to Workbench's README agent section and the review skill defers to the checklist for the review steps
- **AND** neither skill sends the agent to Portfolio or Look ahead

#### Scenario: Repository-native status question

- **WHEN** someone asks about repository status without referring to the vault or an item handoff
- **THEN** the `notes` skill does not claim that request by itself

#### Scenario: Reuse the backup procedure

- **WHEN** weekly review or another workflow such as booking needs to back up changes to notes
- **THEN** it can link to one stable procedure in the notes skill without copying the procedure
