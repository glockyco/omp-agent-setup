# tern-sessions Specification

## Purpose

Open, observe and close fresh Tern sessions on the right host, and distinguish host reachability from access to the specific session and inputs.

## Requirements

### Requirement: Tern session skill

The plugin SHALL ship a `tern` skill for creating, targeting, observing and closing Tern sessions. It SHALL distinguish session names from pane and block IDs, use on-demand Tern help and inspection instead of duplicating the CLI, and direct agents to close only the session they created for the check. For work on another host, it SHALL direct agents to start the session through that host's Tern daemon over SSH so the program runs in the destination's desktop session.

#### Scenario: Verify skill and rule discovery in a new session

- **WHEN** an agent checks a candidate plugin through a fresh Tern-managed OMP session
- **THEN** it uses command help and Tern inspection to create and identify the intended session, observes loaded skills and rules there, and closes that session without closing a borrowed pane

#### Scenario: Start work on the Mac from another host

- **WHEN** an agent starts an OMP session on the Mac from another host
- **THEN** the skill directs it to invoke Tern over SSH on the Mac to start the session, not launch OMP in an `ssh -t` command inside a local pane
- **AND** OMP runs in the Mac's desktop session where `gh` and Git over HTTPS can use the login keychain

### Requirement: Checks in a fresh Tern session

The always-applied personal policy SHALL forbid asking the person to restart OMP or open a terminal for a check. It SHALL point to the `tern` skill for creating a fresh session, observing the result and ending that session.

#### Scenario: A check needs a new environment

- **WHEN** a session must confirm something that only a newly started session shows
- **THEN** the policy directs the agent to the Tern skill to start a session, observe the result and end it
- **AND** it does not ask the person for a restart

### Requirement: Cross-host workflow preflight

The Tern skill SHALL distinguish SSH reachability, Tern daemon availability and local input file access. It SHALL document a Windows-compatible transfer that does not require the native SSH client to resolve a Git Bash temporary path.

#### Scenario: Run a cross-host workflow with a local input

- **WHEN** an agent on Windows needs a remote Tern session to use a local input file
- **THEN** the skill distinguishes SSH reachability, availability of the destination's Tern daemon and file access
- **AND** its transfer instructions do not require native SSH to resolve a Git Bash temporary path

### Requirement: Korolev network requirement

The Tern skill SHALL state that Korolev accepts SSH only while it is on the SCCH network or connected to the FortiClient VPN, and that an SSH connection to Korolev that drops right after login points to a missing VPN before any other cause.

#### Scenario: SSH to Korolev resets after login

- **WHEN** SSH to Korolev authenticates and then fails with "Connection reset by peer"
- **THEN** the skill directs the agent to check the VPN before looking for another cause
