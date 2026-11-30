## MODIFIED Requirements

### Requirement: Drafts, never sending

`draft` SHALL save a new mail or a reply as a draft in the SCCH mailbox's Drafts folder on the Mac and on Korolev, and return its subject and recipients. A reply draft SHALL carry the original's recipients, subject and conversation, so that mail clients show it in the original's thread. No tool SHALL send mail. The `fastmail` backend SHALL refuse drafts and say that its token can only read.

#### Scenario: Draft a reply

- **WHEN** an agent drafts a reply to a mail in the SCCH mailbox
- **THEN** the draft appears in Outlook's Drafts with the original recipients and subject
- **AND** nothing is sent

#### Scenario: Draft on the Mac

- **WHEN** an agent on the Mac drafts a reply to an SCCH mail after the one-time sign-in
- **THEN** the draft appears in the SCCH mailbox's Drafts folder in Outlook on the web, in the original's conversation
- **AND** nothing is sent

#### Scenario: Draft on the Mac without a valid sign-in

- **WHEN** an agent on the Mac drafts while no sign-in is stored or the stored one has expired
- **THEN** the result says that nothing was saved and names the command that signs in again
- **AND** searching and reading SCCH mail still work

### Requirement: Unreachable backends

When a backend cannot be reached, the server SHALL return the results of the other backends and name the unreachable one, the reason and the route that still works. On the Mac, the `scch` backend SHALL search and read Thunderbird's local copy of the SCCH mailbox.

#### Scenario: Korolev is off

- **WHEN** an agent on the Mac searches while Korolev is off
- **THEN** the result holds matches from Thunderbird's copy of the SCCH mailbox and from Fastmail

#### Scenario: Classic Outlook is closed

- **WHEN** an agent on Korolev searches while classic Outlook is not running
- **THEN** the `scch` backend still answers
