# Spec Delta

## MODIFIED Requirements

### Requirement: Plain prose rule

The plugin SHALL ship an always-applied plain-prose rule, separate from the personal policy, for documentation, comments, docstrings, notebooks, commit messages, draft correspondence, review cards and chat. It SHALL ask for what the reader needs, in the reader's words, without filler, keeping uncertainty that changes the reader's decision, and SHALL exclude semicolons between clauses, typographic quotes, em and en dashes, ellipses, arrows, section signs, bold lead-ins and slogans.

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

#### Scenario: A claim is not verified

- **WHEN** an agent reports a result whose source it could not check
- **THEN** the rule keeps the statement that it is unchecked, because the reader may act on it

## ADDED Requirements

### Requirement: Reader-first revision

The plain-prose rule SHALL describe the reader as someone who has not seen the work and needs to know or do something, and SHALL ask for the key point first, the reader's terms and literal wording over mannered prose, with the reason. Good and bad examples for a genre SHALL live in the skill or reference that owns the genre. The rule SHALL NOT carry a list of AI-writing patterns.

#### Scenario: German correspondence with English terms

- **WHEN** an agent drafts German text in a field that uses English terms
- **THEN** the rule directs it to keep the terms readers use rather than translate them

#### Scenario: A wording failure recurs in one genre

- **WHEN** the owner corrects the same kind of wording in review cards, correspondence or reader-facing copy again
- **THEN** the agent adds a contrasting example to the skill or reference for that genre instead of a ban in the always-loaded rule

### Requirement: References for judging text

The plain-prose rule SHALL link a few maintained references the agent can use to judge its own text, such as Wikipedia's Signs of AI writing, and SHALL present them as aids for diagnosis, not as rules, because a living reference stays current with new models while a copied list goes stale.

#### Scenario: Checking a draft before sending it

- **WHEN** an agent finishes reader-facing text
- **THEN** it rereads the text as the reader and may consult the linked references to find what reads as generic or mannered
- **AND** it changes only what makes the text harder for that reader, not every pattern a reference lists
