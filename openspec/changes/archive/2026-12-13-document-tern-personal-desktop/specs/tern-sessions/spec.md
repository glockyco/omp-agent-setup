# Spec Delta

## ADDED Requirements

### Requirement: Personal desktop daemon routing

The Tern skill SHALL list the tailnet SSH route and daemon probe for `desktop`, state that it has no configured OMP browser relay, and distinguish it from the account reached through `desktop-ac`.

#### Scenario: Open a session from elevated SSH

- **WHEN** an agent uses Tern over SSH on `desktop`
- **THEN** the skill directs it to use the signed-in user's unelevated daemon through `TERN_DAEMON_SOCKET`
- **AND** the skill forbids starting a daemon over SSH
