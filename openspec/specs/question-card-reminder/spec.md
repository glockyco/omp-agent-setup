# question-card-reminder Specification

## Purpose

Bring decisions that an agent would ask for in chat to a Plannotator card, where the person sees the material and the answer returns to the session.

## Requirements

### Requirement: Decisions reach a question card

The plugin SHALL continue the main session's turn once with a reminder when its last reply asks the person for a decision and the turn opened no Plannotator review. It SHALL refuse the main session's ask tool with the route to a question card. Subagents SHALL be unaffected, because they report to their parent.

#### Scenario: A decision in the reply

- **WHEN** the main session's last reply addresses a question to the person, ends on a question or asks them to confirm or choose, and its turn opened no Plannotator review
- **THEN** the turn continues once with a reminder to ask through a question card or to end the turn
- **AND** the stop after that continuation ends the turn

#### Scenario: Nothing waits for a decision

- **WHEN** the reply only offers more work, asks the person to report back, or carries a question meant for someone else in a draft, quotation or code
- **THEN** the turn ends without a reminder

#### Scenario: The ask tool

- **WHEN** the main session calls the ask tool
- **THEN** the call is refused with the route to a question card
