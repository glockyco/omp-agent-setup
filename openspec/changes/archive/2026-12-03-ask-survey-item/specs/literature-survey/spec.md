# Spec Delta

## MODIFIED Requirements

### Requirement: Survey location and reuse

The survey reference SHALL direct agents to start a background Bash job with milestone notifications and an explicit disabled deadline. It SHALL have agents keep the survey in the item folder, never at the top level of synced documents, ask which item a survey serves when no item clearly matches, look for earlier surveys of the same question and show `kept.md` beside the chat in Tern when the survey ends.

#### Scenario: Earlier survey of the same item

- **WHEN** an item's folder already holds a survey of the question
- **THEN** the agent continues that survey instead of starting a new directory

#### Scenario: No item matches the question

- **WHEN** no vault item clearly matches the question of a new survey
- **THEN** the agent asks which item the survey serves before it starts the survey
- **AND** it does not create the survey directory at the top level of synced documents

#### Scenario: Survey outlives the Bash default deadline

- **WHEN** a survey begins as a background Bash job
- **THEN** its invocation disables the Bash deadline explicitly and requests milestone notifications
- **AND** omitting the tool deadline and relying on the default is not the documented procedure
