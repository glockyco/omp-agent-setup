# Spec Delta

## MODIFIED Requirements

### Requirement: Match the notes vault and only structured calls

The gate SHALL use the same notes vault root discovery as the skill, match normalized paths within that root and recognize the named vault URI. It SHALL leave unrelated targets alone. Besides structured edits, it SHALL cover only the `workbench` tool actions that write notes. The gate does not cover writes through a shell, the Obsidian CLI, direct eval filesystem operations or other tools. An eval call to the structured tool itself remains a structured call.

#### Scenario: Path aliases and siblings

- **WHEN** two targets resolve to a note through different spellings and a third is in a sibling folder with the same prefix
- **THEN** the gate treats the first two as vault targets and leaves the third alone

#### Scenario: Direct process or eval write

- **WHEN** an agent changes a note using a shell command, the Obsidian CLI or direct filesystem code in eval
- **THEN** this gate does not intercept that operation

## ADDED Requirements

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
