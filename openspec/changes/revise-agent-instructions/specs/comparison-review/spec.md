# Spec Delta

## ADDED Requirements

### Requirement: Comparison at the proposed edit

The `compare-options` description SHALL make the skill apply before the agent proposes or applies a material change to visible wording, layout or framing while the choice is open, including a departure from an approved version, and not only when the person asks for a comparison.

#### Scenario: An agent is about to change approved copy

- **WHEN** an agent's next edit would materially change visible text the person approved
- **THEN** the skill's trigger applies before the edit and the change goes to a private preview

### Requirement: Answerable question cards

A decision, approval or question card SHALL contain everything needed to answer it without the chat: the current state, the proposal, the feedback it addresses and, for visual changes, the matching views or the live preview.

#### Scenario: Review of feedback-driven changes

- **WHEN** an agent asks the person to approve changes made in response to feedback
- **THEN** the card lists that feedback beside each change
