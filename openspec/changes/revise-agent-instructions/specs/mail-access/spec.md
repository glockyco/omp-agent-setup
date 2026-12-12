# Spec Delta

## MODIFIED Requirements

### Requirement: Unreachable backends

When a backend cannot be reached or fails, the server SHALL return the results of the other backends and name each failed one, the reason and the route that still works. The search description SHALL tell agents that matches from another backend or a `No matches.` heading do not show that the failed backend was searched, so they check its status before reporting that a mail does not exist.

#### Scenario: Korolev is off

- WHEN an agent on the Mac searches while Korolev is off and Thunderbird is not running
- THEN the result holds matches from the SCCH mailbox and from Fastmail

#### Scenario: Microsoft Graph is unreachable

- WHEN an agent on either host searches while the SCCH Graph route cannot be reached
- THEN the result holds the Fastmail matches and names Outlook on the web as the manual route for SCCH mail

#### Scenario: Classic Outlook is closed

- WHEN an agent searches on Korolev while classic Outlook is closed and the Mac is off
- THEN the `scch` backend still answers without opening Outlook

#### Scenario: One backend fails

- **WHEN** a requested backend failed and the result otherwise shows matches or `No matches.`
- **THEN** the agent reports that backend's mail as unchecked instead of reporting that no such mail exists

### Requirement: Replace a draft

`draft` SHALL take the id of an earlier draft to replace. When the id names no unsent mail in the Drafts folder of the new draft's mailbox, `draft` SHALL save nothing and say why. Otherwise it SHALL save the new draft first, then move the earlier one to the deleted mail folder of its mailbox, Deleted Items for SCCH and Trash for Fastmail, and report whether the earlier draft moved, stayed in Drafts or could not be confirmed.

#### Scenario: Revise a draft

- **WHEN** an agent drafts a mail with the id of the draft it saved before
- **THEN** Drafts holds the new draft and not the earlier one
- **AND** the earlier draft is in Deleted Items

#### Scenario: Replace a received mail

- **WHEN** an agent gives the id of a mail in the Inbox as the draft to replace
- **THEN** the result says that only drafts can be replaced
- **AND** nothing is saved, moved or sent

#### Scenario: Revise a private draft

- **WHEN** an agent drafts a Fastmail reply with the id of the Fastmail draft it saved before
- **THEN** Fastmail's Drafts holds the new draft and the earlier one is in Trash

#### Scenario: The earlier draft cannot be moved

- **WHEN** the new draft saves but moving the earlier one fails or cannot be confirmed
- **THEN** the result names the new draft as saved and the earlier move as failed or unconfirmed
- **AND** the agent checks Drafts before saving or discarding again
