# research-paper-writing Specification

## Purpose

Make the complete Research Paper Writing Skills guidance available in personal OMP sessions for planning, drafting, revising, and reviewing research papers without changing the separate evidence-verification workflow.

## Requirements

### Requirement: Discoverable complete writing skill

The personal OMP plugin SHALL provide one discoverable `research-paper-writing` skill with its upstream core workflow and all supporting section guides and examples available from the immutable plugin package. The package SHALL preserve upstream attribution and redistribution notices and SHALL not require a mutable checkout or runtime download.

#### Scenario: Discover a packaged writing skill

- **WHEN** a wrapped OMP session loads the personal plugin from its packaged path
- **THEN** it can discover the `research-paper-writing` skill and read its linked section guides and examples from that same package

#### Scenario: Load without external installation

- **WHEN** the skill is requested in a session without an upstream checkout or package manager
- **THEN** its guidance is available without fetching or installing the upstream repository

### Requirement: Outline-first drafting and review

The skill SHALL guide the agent to establish the paper story and section outline before drafting detailed paragraphs. It SHALL support paragraph flow checks, reverse outlining of existing prose, claim-to-evidence review, and skeptical pre-submission review through the applicable section guides.

#### Scenario: Plan a paper section

- **WHEN** a user asks for help drafting an introduction or another supported paper section
- **THEN** the agent can follow the upstream outline-first workflow and consult the guide for that section

#### Scenario: Review an existing draft

- **WHEN** a user asks whether a section flows or its major claims are supported
- **THEN** the agent can reverse-outline its paragraphs and identify claims needing evidence rather than presenting unsupported claims as verified

### Requirement: Independent writing and evidence guidance

The writing skill SHALL coexist with the existing `research-evidence` skill. Adding it SHALL NOT replace the evidence skill, claim automatic source verification, or impose a separate AI4SE reporting skill or one universal paper-type checklist.

#### Scenario: Request writing and source verification

- **WHEN** a user requests both a paper revision and verification of cited research
- **THEN** the writing guidance remains available for structure and presentation
- **AND** the existing evidence workflow remains available for source verification

### Requirement: Manuscript evidence handoff and review output

The writing skill SHALL use verified evidence to draft or revise manuscript text. It SHALL defer fresh literature discovery and source verification to the evidence workflow and SHALL keep review notes, self-review checklists and claim-evidence maps out of the manuscript.

#### Scenario: Rewrite Related Work using established evidence

- **WHEN** a manuscript revision can use supplied verified sources without new coverage or verification
- **THEN** the writing skill revises the prose without initiating a literature search

#### Scenario: Check a manuscript before submission

- **WHEN** the writing skill conducts an adversarial review before submission
- **THEN** it records concerns and checklist answers outside the manuscript and applies only manuscript revisions to the manuscript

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
