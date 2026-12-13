# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Examples live with their genre

Good and bad examples for a genre SHALL live in the skill or reference that owns the genre. The plain-prose rule SHALL carry only points that apply across genres, each in one line or two, and SHALL NOT carry genre examples or a growing list of banned words, because every line of the always-loaded rule costs every session.

#### Scenario: A wording failure recurs in one genre

- **WHEN** the owner corrects the same kind of wording in review cards, correspondence or reader-facing copy again
- **THEN** the agent adds a contrasting example to the skill or reference for that genre instead of a ban in the always-loaded rule
