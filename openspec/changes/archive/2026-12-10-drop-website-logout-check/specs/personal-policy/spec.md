# Spec Delta

## REMOVED Requirements

### Requirement: Short personal policy

**Reason**: It required a website logout check, which made agents log out of portals after every look and log in again for each further step.

**Migration**: Replaced by Short always-applied personal policy, which keeps the other guarantees and leaves website sessions open.

## ADDED Requirements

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
