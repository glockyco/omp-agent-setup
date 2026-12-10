# personal-policy Specification

## Purpose

Keep short personal instructions always available while leaving procedures to the skills and capability contracts that own them.

## Requirements

### Requirement: Preserve open todos

The personal policy SHALL direct agents to add requests or side tasks with `todo append` and update, finish or drop existing todos one by one. Agents SHALL use `todo init` only when no todo is open or after carrying every open todo into the replacement list.

#### Scenario: A request arrives during open work

- **WHEN** an agent receives a side task while todos remain open
- **THEN** the policy directs it to append that task without replacing the open list

#### Scenario: Replace a todo list

- **WHEN** an agent initializes a replacement list with open todos
- **THEN** every open todo is carried into the new list

### Requirement: Evidence before actionable claims

The always-applied personal policy SHALL direct agents to check the authoritative source using the smallest relevant check before making a claim someone might act on about code, tools, services, documents or people. It SHALL require labeling anything the agent could not verify as unchecked.

#### Scenario: A proposed action depends on a service capability

- **WHEN** the agent needs to claim that a service can perform an action
- **THEN** it checks the relevant authoritative interface or documentation before recommending the action
- **AND** it labels the claim unchecked if it cannot verify it

### Requirement: Short always-applied personal policy

The plugin SHALL keep always-applied rules short and point to the owner of each procedure. The personal policy SHALL retain host-native interface verification, durable storage and open todos when replacing the todo list. It SHALL NOT direct agents to log out of websites.

#### Scenario: Read global policy

- **WHEN** OMP loads the plugin rules
- **THEN** the personal policy does not route technical or scientific writing to an STE skill
- **AND** the documentation and plain-prose rules retain their distinct guidance

#### Scenario: Preserve lasting work

- **WHEN** a fresh session loads the manager-installed personal plugin
- **THEN** its personal policy directs work that should outlive the session into its repository, the notes vault or a synced documents folder
- **AND** it forbids storing that work in temporary directories because the system deletes files there

#### Scenario: Leave website sessions open

- **WHEN** OMP loads the plugin rules
- **THEN** the personal policy contains no instruction to log out of a website or to check a logout
