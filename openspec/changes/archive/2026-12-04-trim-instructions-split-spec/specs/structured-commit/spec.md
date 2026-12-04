## ADDED Requirements

### Requirement: Checks after a push

The personal policy SHALL have agents wait for the checks of a push and fix or report a failure when checks exist. A push to the private notes backup with no checks SHALL NOT require waiting for a check that does not exist.

#### Scenario: A pushed branch fails its checks

- **WHEN** an agent has pushed and a check fails
- **THEN** the personal policy directs it to fix the failure or report it

#### Scenario: The notes backup runs no checks

- **WHEN** the private notes backup receives a push and has no checks
- **THEN** the agent does not wait for a check

### Requirement: Always-applied commit guards

The personal policy SHALL state the checkpoint, task-owned staging and explicit push guards and point to the commit policy for structured transport and causal bodies. It SHALL identify the private notes vault backup after every vault change as the only exception to both staging and push guards.

#### Scenario: Load the checkpoint guard

- **WHEN** OMP loads the personal policy
- **THEN** it requires a commit after each coherent, verified unit of multi-step work
- **AND** it points to the commit policy for structured transport and causal bodies

#### Scenario: Back up a private vault edit

- **WHEN** work changes the private notes vault
- **THEN** the personal policy directs a backup after the change under the notes skill's staging and push conditions
- **AND** the policy permits no other exception to task-owned staging or asking before a push
