# Spec Delta

## ADDED Requirements

### Requirement: Korolev network requirement

The Tern skill SHALL state that Korolev accepts SSH only while it is on the SCCH network or connected to the FortiClient VPN, and that an SSH connection to Korolev that drops right after login points to a missing VPN before any other cause.

#### Scenario: SSH to Korolev resets after login

- **WHEN** SSH to Korolev authenticates and then fails with "Connection reset by peer"
- **THEN** the skill directs the agent to check the VPN before looking for another cause
