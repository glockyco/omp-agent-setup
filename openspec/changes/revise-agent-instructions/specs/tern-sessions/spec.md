# Spec Delta

## MODIFIED Requirements

### Requirement: Korolev network requirement

The Tern skill SHALL state that Korolev accepts SSH only while it is on the SCCH network or connected to the FortiClient VPN, and that an SSH connection to Korolev that drops right after login points to a missing VPN before any other cause. It SHALL show how to probe each host and its desktop Tern daemon. A working SSH probe shows the route to that host only, so a task that needs another service SHALL check that service from the session that will use it.

#### Scenario: SSH to Korolev resets after login

- **WHEN** SSH to Korolev authenticates and then fails with "Connection reset by peer"
- **THEN** the skill directs the agent to check the VPN before looking for another cause

#### Scenario: A Mac task needs an SCCH-only service

- **WHEN** a task on the Mac needs a service that is reachable only on the SCCH network, such as the `scch` vault, and SSH to Korolev works
- **THEN** the skill directs the agent to use the service where it is reachable and to check it and its sign-in from that session before claiming access

## ADDED Requirements

### Requirement: Browser relay and sign-in handoff

The Tern skill SHALL name Brave as the relay browser on the Mac and Edge on Korolev, separately from the desktop's default browser, and SHALL direct agents to leave a sign-in, approval or CAPTCHA prompt in a pane the person can reach and to recheck it after they confirm.

#### Scenario: The person has to sign in

- **WHEN** a page needs the person's sign-in, approval or CAPTCHA
- **THEN** the skill directs the agent to open it in a Tern pane the person can reach, leave it at the prompt and recheck after they confirm
