# notes-vault-edit-gate Specification

## Purpose

Make OMP read the notes workflow before it performs a structured edit in the personal Obsidian notes vault.

## Requirements

### Requirement: Notes skill before structured mutation

The plugin SHALL block a structured `edit` or `write` targeting a file in the `notes` vault until the same session successfully completes a `read` of `skill://notes`. The refusal SHALL instruct the agent to read that URI. A blocked multi-file edit SHALL change none of its targets.

#### Scenario: Edit a note before reading the skill

- **WHEN** an agent targets a note using its vault URI, filesystem path or hashline header without a successful skill read
- **THEN** the tool refuses before making any change and says to read `skill://notes`

#### Scenario: Patch both a note and a project file

- **WHEN** an unopened gate receives an `edit` that includes one note and one file outside the vault
- **THEN** neither file changes

#### Scenario: Move a file into the notes vault

- **WHEN** an unopened gate receives an `edit` with a source outside the vault and a move destination that resolves inside it
- **THEN** it blocks the edit and neither path changes

#### Scenario: Read and retry

- **WHEN** the agent successfully reads `skill://notes` and retries in the same session
- **THEN** the gate no longer blocks the call and normal tool validation applies
- **AND** the notes skill still requires reading the vault conventions before changing notes

#### Scenario: A read is unsuccessful or irrelevant

- **WHEN** the agent reads a different path, its read fails or a skill read has not yet finished
- **THEN** the gate remains closed

### Requirement: Gate state follows session boundaries

The gate SHALL keep successful reads in memory for the calling session only. Start, switch, branch, clear and compaction SHALL discard earlier reads and pending read attempts. A result from before the reset SHALL NOT reopen the gate.

#### Scenario: Leave the original context

- **WHEN** OMP starts, switches, branches, clears or compacts a session after a successful read in the prior context
- **THEN** the next structured notes mutation needs a new successful read

#### Scenario: Parent and child have separate reads

- **WHEN** the main session has read the skill and a child has not
- **THEN** the gate still blocks a structured notes mutation from that child

### Requirement: Match the notes vault and only structured calls

The gate SHALL use the same notes vault root discovery as the skill, match normalized paths within that root and recognize the named vault URI. It SHALL leave unrelated targets alone. Besides structured edits, it SHALL cover only the `workbench` tool actions that write notes. The gate does not cover writes through a shell, the Obsidian CLI, direct eval filesystem operations or other tools. An eval call to the structured tool itself remains a structured call.

#### Scenario: Path aliases and siblings

- **WHEN** two targets resolve to a note through different spellings and a third is in a sibling folder with the same prefix
- **THEN** the gate treats the first two as vault targets and leaves the third alone

#### Scenario: Direct process or eval write

- **WHEN** an agent changes a note using a shell command, the Obsidian CLI or direct filesystem code in eval
- **THEN** this gate does not intercept that operation

### Requirement: Explain an unaccepted notes skill read

A notes mutation refusal SHALL tell the caller to complete the canonical skill read. If a previously successful read was invalidated by a known lifecycle event, it SHALL name that event. Otherwise it SHALL explain that the caller has not completed a successful read in this context. Diagnostics SHALL NOT grant mutation permission.

#### Scenario: A session transition invalidates a successful read

- **WHEN** a caller completes a canonical read, then switches sessions, branches or compacts and tries to edit a note
- **THEN** the refusal names the transition and the edit remains blocked until a new successful read completes

### Requirement: Workbench note writes need the notes skill

The gate SHALL refuse a `workbench` tool call with action step, wait or log, with the same refusal as a structured edit, until the calling agent's context has completed a successful read of `skill://notes`. It SHALL allow actions link and item, which do not write notes. Commands the person types and Workbench's own collection in Obsidian SHALL stay outside the gate.

#### Scenario: Waiting follow-up before the skill read

- **WHEN** an agent calls `workbench` with action wait before a successful read of `skill://notes` in its context
- **THEN** the call is refused before any note changes and the refusal says to read `skill://notes`

#### Scenario: Linking and reading the handoff

- **WHEN** an agent calls `workbench` with action link or item before reading the skill
- **THEN** the gate lets the call through

#### Scenario: The person adds a step

- **WHEN** the person types `/workbench:step` in the session
- **THEN** the gate does not intercept the command

#### Scenario: Collection moves finished tasks

- **WHEN** Workbench's collection on the configured desktop moves finished tasks into daily notes
- **THEN** the gate is not involved, and Workbench still leaves notes that are open for editing or changed in the last ten minutes for a later run
