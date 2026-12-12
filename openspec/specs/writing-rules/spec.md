# writing-rules Specification

## Purpose

Set distinct always-applied rules for plain prose and repository documentation without changing the conventions of other formats or vault notes.

## Requirements

### Requirement: Plain prose rule

The plugin SHALL ship an always-applied plain-prose rule, separate from the personal policy, for documentation, comments, docstrings, notebooks, commit messages, draft correspondence, review cards and chat. It SHALL ask for what the reader needs, in the reader's words, without filler or hedging, and SHALL exclude semicolons between clauses, typographic quotes, em and en dashes, ellipses, arrows, section signs, bold lead-ins and slogans.

#### Scenario: Load the rule

- **WHEN** OMP starts with the manager-installed personal plugin
- **THEN** the system prompt carries the plain-prose rule beside the personal policy

#### Scenario: Explain a setting to a player

- **WHEN** an agent writes help text for a setting in a game mod
- **THEN** the rule directs it to say what the setting does for the player in the words players use
- **AND** to leave out cases the player does not need, such as a broken weapon slot

#### Scenario: Revise a draft reply or review card

- **WHEN** an agent drafts a reply or opens a new review round
- **THEN** the draft gives the recipient only the current request or choice, the context they need and what they can do next
- **AND** it does not retell earlier rounds

### Requirement: Prose rule exemptions

The plain-prose rule SHALL leave the punctuation of code, grammars, quotations, and manuscripts such as papers and theses unchanged. It SHALL NOT prescribe a controlled language. The only writing it SHALL route to a skill is text that players or users of a product read, which goes to the `user-text` skill.

#### Scenario: Read the exemptions

- **WHEN** OMP loads the plugin rules
- **THEN** the plain-prose rule names code, grammars, quotations and manuscripts as exempt
- **AND** the only writing it routes to a skill is text for players and users of a product

### Requirement: Documentation rule

The plugin SHALL ship a separate always-applied rule for repository documentation, including READMEs, guides, runbooks and agent instructions. Documentation SHALL describe the current state, refer facts to their source and keep evidence, history and longer rationale in change records. Finished one-time procedures SHALL be deleted. Plans changing documentation SHALL name reader needs rather than content to copy. The rule SHALL defer to the vault's own conventions for vault notes.

#### Scenario: Load the rule

- **WHEN** OMP starts with the manager-installed personal plugin
- **THEN** the system prompt carries the documentation rule beside the personal policy and the plain-prose rule
- **AND** documentation addresses its reader and agent instructions say what needs approval

#### Scenario: Edit a vault note

- **WHEN** an agent records a reversed decision in a note of the notes vault
- **THEN** the documentation rule defers to the vault's conventions rather than deciding what belongs in the note

#### Scenario: Introduce a repository

- **WHEN** an agent writes the opening of a README for a plugin that serves one person's vault
- **THEN** the rule directs it to say what the plugin does and for which vault

#### Scenario: Rewrite a README

- **WHEN** an agent rewrites a README that mixes setup with release procedures and internals
- **THEN** the rule directs it to explain the project, setup and use and link to the rest rather than repeat it

### Requirement: User-facing text skill

The plugin SHALL ship a `user-text` skill for text that players or users of a product read, and the plain-prose rule SHALL point to it. The skill SHALL direct agents to describe what readers see and do, with each control beside the step that uses it, to leave out what the product handles for them or what they meet anyway in normal use, to put lookup information in tables and to name headings after what readers look for.

#### Scenario: Explain how to buy from a trader

- **WHEN** an agent writes page copy that explains buying from a trader
- **THEN** the skill directs it to say what the player sees and does and what it costs
- **AND** to leave out the interaction range, idle or combat checks and internal timing that the game enforces anyway

#### Scenario: Document a mod's list view

- **WHEN** an agent writes the usage section of a mod's README
- **THEN** the skill directs it to give each control beside the step that uses it, the meanings of icons in a table and headings named after what players look for
- **AND** to leave out paragraphs that explain how features stack

### Requirement: Examples live with their genre

Good and bad examples for a genre SHALL live in the skill or reference that owns the genre. The plain-prose rule SHALL NOT carry a list of writing patterns to avoid, because every line of the always-loaded rule costs every session.

#### Scenario: A wording failure recurs in one genre

- **WHEN** the owner corrects the same kind of wording in review cards, correspondence or reader-facing copy again
- **THEN** the agent adds a contrasting example to the skill or reference for that genre instead of a ban in the always-loaded rule
