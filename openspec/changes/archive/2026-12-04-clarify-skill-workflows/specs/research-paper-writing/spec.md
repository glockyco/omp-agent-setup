## ADDED Requirements

### Requirement: Manuscript evidence handoff and review output

The writing skill SHALL use verified evidence to draft or revise manuscript text. It SHALL defer fresh literature discovery and source verification to the evidence workflow and SHALL keep review notes, self-review checklists and claim-evidence maps out of the manuscript.

#### Scenario: Rewrite Related Work using established evidence

- **WHEN** a manuscript revision can use supplied verified sources without new coverage or verification
- **THEN** the writing skill revises the prose without initiating a literature search

#### Scenario: Check a manuscript before submission

- **WHEN** the writing skill conducts an adversarial review before submission
- **THEN** it records concerns and checklist answers outside the manuscript and applies only manuscript revisions to the manuscript
