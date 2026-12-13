# Spec Delta

## ADDED Requirements

### Requirement: Sentence-level manuscript guidance

The skill SHALL direct agents to report results with their numbers and what they compare to instead of ratings, to state the study's limits once in the threats to validity while keeping supported claims at full strength, to name a technique or tool by the term its own papers use, and to take word choice from the author's published papers. Its flow check SHALL connect sentences through their content rather than through phrases that only announce the next sentence.

#### Scenario: Describe an improvement

- **WHEN** an agent revises a sentence saying a technique is "far more effective"
- **THEN** the skill directs it to give the measured values and the baseline they compare to

#### Scenario: Scope a contribution

- **WHEN** an agent drafts an abstract for a study with known limits
- **THEN** the abstract says what the study does without "we do not claim" clauses
- **AND** the limits appear once in the threats to validity

#### Scenario: Fix weak flow

- **WHEN** a paragraph's flow check fails
- **THEN** the skill directs the agent to connect sentences through their content and not to add signposts such as "This matters because"
