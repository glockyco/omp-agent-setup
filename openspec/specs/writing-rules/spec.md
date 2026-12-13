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

Good and bad examples for a genre SHALL live in the skill or reference that owns the genre. The plain-prose rule SHALL carry only points that apply across genres, each in one line or two, and SHALL NOT carry genre examples or a growing list of banned words, because every line of the always-loaded rule costs every session.

#### Scenario: A wording failure recurs in one genre

- **WHEN** the owner corrects the same kind of wording in review cards, correspondence or reader-facing copy again
- **THEN** the agent adds a contrasting example to the skill or reference for that genre instead of a ban in the always-loaded rule

### Requirement: Concrete wording points

The plain-prose rule SHALL direct agents to name the thing they mean, with a number's unit and comparison, to use the reader's term and explain unfamiliar ones, to keep sentences short but whole, and to say what something is rather than what it is not, without apologies, signposts, selling words or unmeasured ratings.

#### Scenario: Report a measured change

- **WHEN** an agent writes that a change made a page faster
- **THEN** the rule directs it to give the number with its unit and what it compares to, such as the time before the change

#### Scenario: Compress a booking comment

- **WHEN** an agent shortens a sentence until it drops its verb or subject, such as "keep long HDB texts out"
- **THEN** the rule directs it to keep the sentence whole and say what was done

### Requirement: Register of drafts to people

The plain-prose rule SHALL direct agents to write a draft to a person in the language and register of their thread.

#### Scenario: Draft a German team message

- **WHEN** an agent drafts a reply in a German thread with a colleague
- **THEN** the draft is in German and keeps the English technical terms the team uses

### Requirement: Reread before showing a draft

Before showing a draft that someone will read or send, the plain-prose rule SHALL have the agent reread it as that reader and fix each sentence that breaks one of the rule's points.

#### Scenario: Show a review card

- **WHEN** an agent has drafted a review card
- **THEN** it rereads the card as the person who answers it and fixes sentences that break a point before opening the review

### Requirement: Player words from player-written pages

The `user-text` skill SHALL direct agents, before drafting, to read a page that players wrote about the same game and take its words, and to use the names the game shows rather than names from its source code or data.

#### Scenario: Describe a quest step

- **WHEN** an agent describes a quest step whose source code calls the action `ReturnItem`
- **THEN** the skill directs it to the words a wiki guide for that quest uses and the times and names the game shows
