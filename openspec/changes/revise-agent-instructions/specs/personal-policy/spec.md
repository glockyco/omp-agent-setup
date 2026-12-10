# Spec Delta

## ADDED Requirements

### Requirement: Autonomy contract

The always-applied personal policy SHALL state what agents do without asking: in-scope, reversible work, routine lookups, focused checks, local checkpoints and the next steps of a settled plan, including repairing or routing around a failing tool. It SHALL name what needs a person: an open material choice, an action a workflow or repository marks as needing approval, and input only the person can give. It SHALL give the reason for both sides.

#### Scenario: A plan already settles the next step

- **WHEN** a vault item, report or approved change already decides what to do next and the agent can do it
- **THEN** the policy directs the agent to carry it out and report the result
- **AND** not to ask the person to confirm the decision again

#### Scenario: A tool fails during the work

- **WHEN** a tool or route the task depends on fails
- **THEN** the policy directs the agent to try the alternate route or repair within scope and continue the independent work
- **AND** to ask only for the specific input or approval it cannot obtain itself

#### Scenario: An external effect needs approval

- **WHEN** a step publishes, deploys, sends, pays or changes shared or live state that a workflow or repository marks as needing approval
- **THEN** the policy directs the agent to prepare and verify the step and ask for that approval before taking it

### Requirement: Continue from settled decisions

The personal policy SHALL direct agents continuing earlier work to read the current artifact and its plan or handoff, and when those do not settle a question, the OMP history of the host that ran the work, before reopening a decision or reporting what remains. Agents SHALL carry the latest explicit answer forward within its scope, because the person should only resolve what is still open.

#### Scenario: A question was answered in an earlier session

- **WHEN** a question the agent would ask was answered in an earlier session on either host
- **THEN** the policy directs the agent to find and apply that answer instead of asking again

### Requirement: Close out against the actual state

Before reporting completion or listing what remains, agents SHALL compare each requested result with the actual artifact, service or task state, finish the workflow's final steps and list open work from its authoritative source in full. They SHALL report a checkpoint as a checkpoint and name what blocks each unfinished result.

#### Scenario: Asked what is left

- **WHEN** the person asks what is left on an item that has a vault note
- **THEN** the policy directs the agent to list every open task in that note, not only the ones the session touched

### Requirement: Fix the shared cause

For a defect or a correction that could recur, the personal policy SHALL direct agents to trace it to the behavior or instruction that produces it, fix it where that cause lives and check the other places that share it, because a local patch leaves the same failure elsewhere.

#### Scenario: The person corrects a recurring mistake

- **WHEN** the person corrects behavior that an instruction or a missing fact produces
- **THEN** the policy directs the agent to record the fact with its reason in the layer that owns it
- **AND** to check one case that used to fail in a fresh session

### Requirement: Managed working style

The plugin SHALL deliver the working-style rules that apply in every repository, so both hosts load the same text from a versioned source. Agents SHALL NOT depend on an unmanaged per-host rules file.

#### Scenario: A session starts on either host

- **WHEN** OMP starts on the Mac or on Korolev with the manager-installed plugin
- **THEN** the system prompt carries the same working-style rules on both hosts
