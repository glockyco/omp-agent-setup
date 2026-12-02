# Spec Delta

## ADDED Requirements

### Requirement: Vault backup credentials by host

The `notes` skill SHALL direct agents on the Mac to fetch and push from a session that can read the login keychain. It SHALL direct agents to report credential failures and not reset the branch to work around them.

#### Scenario: An agent works over SSH on Korolev

- **WHEN** an agent commits the vault in an SSH session on Korolev with working Git credentials
- **THEN** the skill allows it to push from that session

#### Scenario: The vault is backed up from the Mac

- **WHEN** the agent needs to fetch or push the private notes remote from the Mac
- **THEN** the skill directs it to run Git in a session with access to the Mac's login keychain, such as a Tern session on the Mac

#### Scenario: Backup credentials fail

- **WHEN** Git cannot authenticate during a vault fetch or push
- **THEN** the skill directs the agent to report the credential failure without resetting the branch

## MODIFIED Requirements

### Requirement: Tern session skill

The plugin SHALL ship a `tern` skill for creating, targeting, observing and closing Tern sessions. It SHALL distinguish session names from pane and block IDs, use on-demand Tern help and inspection instead of duplicating the CLI, and direct agents to close only the session they created for the check. For work on another host, it SHALL direct agents to start the session through that host's Tern daemon over SSH so the program runs in the destination's desktop session.

#### Scenario: Verify skill and rule discovery in a new session

- **WHEN** an agent checks a candidate plugin through a fresh Tern-managed OMP session
- **THEN** it uses command help and Tern inspection to create and identify the intended session, observes loaded skills and rules there, and closes that session without closing a borrowed pane

#### Scenario: Start work on the Mac from another host

- **WHEN** an agent starts an OMP session on the Mac from another host
- **THEN** the skill directs it to invoke Tern over SSH on the Mac to start the session, not launch OMP in an `ssh -t` command inside a local pane
- **AND** OMP runs in the Mac's desktop session where `gh` and Git over HTTPS can use the login keychain

## REMOVED Requirements

### Requirement: Vault pushes from any session

**Reason**: A plain SSH login on the Mac cannot read the login keychain.

**Migration**: Follow Vault backup credentials by host.
