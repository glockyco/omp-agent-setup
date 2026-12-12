# Spec Delta

## ADDED Requirements

### Requirement: Terms and unchecked statements

The plain-prose rule SHALL keep a field's English terms in German text and SHALL keep a statement that something is unchecked, because readers use those terms and may act on an unchecked claim.

#### Scenario: German correspondence with English terms

- **WHEN** an agent drafts German text in a field that uses English terms
- **THEN** the rule directs it to keep the terms readers use rather than translate them

#### Scenario: A claim is not verified

- **WHEN** an agent reports a result whose source it could not check
- **THEN** the rule keeps the statement that it is unchecked, because the reader may act on it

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
