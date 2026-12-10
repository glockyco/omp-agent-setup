# Spec Delta

## ADDED Requirements

### Requirement: Host and sign-in map

The Tern skill SHALL hold one map of the hosts agents work on: how to probe each host, that Korolev is reachable over SSH only through the SCCH network or FortiClient VPN so a working connection also shows that SCCH-only services are reachable from the Mac, which browser the relay uses on each host, and how to leave a sign-in or CAPTCHA page in a pane the person can reach.

#### Scenario: SCCH services are needed from the Mac

- **WHEN** a task on the Mac needs an SCCH-only service such as the `scch` vault or SharePoint
- **THEN** the skill directs the agent to probe `ssh korolev` and treat a working connection as access to the SCCH network

#### Scenario: The person has to sign in

- **WHEN** a page needs the person's sign-in, approval or CAPTCHA
- **THEN** the skill directs the agent to open it in a Tern pane the person can reach, leave it at the prompt and recheck after they confirm
