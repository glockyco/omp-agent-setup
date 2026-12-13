# Spec Delta

## ADDED Requirements

### Requirement: Body requirement by origin

`personal_commit` SHALL require a nonempty body when `origin` is absent or points to a GitHub repository owned by `glockyco`. For other origins the body SHALL be optional, and an omitted or blank body SHALL produce a subject-only message.

#### Scenario: Personal repository without a body

- **WHEN** the tool receives an omitted or blank body in a repository without `origin` or with a `glockyco` GitHub `origin`
- **THEN** it rejects the input and says the body is required

#### Scenario: Foreign repository without a body

- **WHEN** the tool receives an omitted or blank body in a repository with another `origin`
- **THEN** the formatted message is the subject followed by a single newline

## MODIFIED Requirements

### Requirement: Structured commit input

The `personal_commit` tool SHALL accept `commit`, `amend` and `preview` with separate subject and body fields. An explicit `repo` SHALL be absolute for every action. If omitted, the target SHALL be the session working directory. Every action SHALL require a single-line subject of at most 72 characters and SHALL reject literal `\n` in either field. The subject schema and generated help SHALL state the length limit.

#### Scenario: Preview a valid message

- **WHEN** the tool receives a valid subject and a causal body for preview in a Git work tree
- **THEN** it returns the exact formatted message without mutating the repository

#### Scenario: Reject escaped newlines

- **WHEN** either structured text field contains literal `\n`
- **THEN** the tool rejects the input before writing or executing anything

#### Scenario: Discover the limit before calling the tool

- **WHEN** an agent reads the subject field or runs `personal_commit --help`
- **THEN** it sees the 72-character limit
- **AND** a subject longer than that is rejected without truncation in any repository

#### Scenario: Reject a relative target for any action

- **WHEN** commit, amend or preview receives a relative `repo`
- **THEN** the tool rejects it before checking the repository and asks for an absolute path

### Requirement: Self-contained commit messages

A commit body SHALL give the reason for the change, not who asked for it. It SHALL NOT cite a request, feedback, or the conversation as the reason. The commit policy and the `personal_commit` `body` field description SHALL both state this. The commit policy SHALL direct agents not to restate the diff, describe people in the third person by role or background, or justify a change by who made it.

#### Scenario: Revise work after feedback

- **WHEN** the agent commits a revision that follows feedback
- **THEN** the body states why the revision is needed
- **AND** it contains no phrase such as "as requested", "per feedback", or "the user asked"

#### Scenario: Inspect the tool before a call

- **WHEN** an agent reads the `personal_commit` `body` field description
- **THEN** it states that the body gives the reason, not who asked
- **AND** it states where the body is required

#### Scenario: Add an affiliation

- **WHEN** the agent commits an added affiliation
- **THEN** no text describes the author's role, employer or other work

### Requirement: Foreign repository message guidance

The commit policy SHALL have agents use a foreign project's CONTRIBUTING, AGENTS.md, pull request template and recent history for commit subjects, bodies, language and pull request titles and bodies. Where that history has subject-only commits, agents SHALL write subject-only commits. Explicit push authorization still applies. Atomic checkpoints apply where the project lets agents commit without a request.

#### Scenario: Prepare a contribution to another project

- **WHEN** a foreign project uses a non-Conventional subject and a pull request template
- **THEN** the agent follows its documented subject, title and body conventions instead of imposing the personal grammar
- **AND** the agent prepares an atomic commit where the project allows it and does not push without a request

#### Scenario: Shared paper with subject-only history

- **WHEN** an Overleaf project's recent commits have subjects and no bodies
- **THEN** the agent's commits there have subjects and no bodies
