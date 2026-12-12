# Spec Delta

## MODIFIED Requirements

### Requirement: Truthful transferred task records

The generated archive workflow SHALL require recording a transfer and its destination in `tasks.md` before archiving an OpenSpec change whose remaining tasks moved to another change or repository. It SHALL require converting transferred tasks to plain bullets rather than leaving unchecked tasks or marking unperformed work complete. The rule lives in the archive workflow, because only archiving needs it.

#### Scenario: Archive transferred work

- **WHEN** remaining tasks moved to another change or repository
- **THEN** the archive workflow directs the agent to record the transfer and destination in `tasks.md` before archiving
- **AND** transferred tasks become plain bullets without claiming completion

#### Scenario: Observe installed archive guidance

- **WHEN** a fresh OMP session loads the archive workflow from the manager-installed personal plugin
- **THEN** the workflow includes the transfer-record and plain-bullet instruction
- **AND** `bun run check:openspec-adapters` fails when the generated workflow lacks it

## ADDED Requirements

### Requirement: Artifacts change with the code

The generated apply workflow SHALL direct agents to update the proposal, design, specs or tasks in the same change as the code when implementation or live data shows them wrong, and to name the evidence. It SHALL pause for the user only when the correction changes the requested outcome or a choice the user made, because artifacts record the current understanding of the system, as tests do.

#### Scenario: Implementation contradicts the design

- **WHEN** an agent implementing a change finds that live data defeats a design choice and a correction keeps the requested outcome
- **THEN** the apply workflow directs it to change the design and spec together with the code and to name the evidence
- **AND** it continues without asking

#### Scenario: The correction changes an approved choice

- **WHEN** the correction would change what the user asked for or a choice the user made
- **THEN** the apply workflow directs the agent to show the evidence and the proposed change and to ask
