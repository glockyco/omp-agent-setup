# Spec Delta

## ADDED Requirements

### Requirement: Each mail once in Thunderbird's copy

On the Mac, `search`, `read` and `thread` SHALL show each mail of Thunderbird's copy once, with the folders whose index points to it. When no index points to any copy, they SHALL show the mail with the folders of its copies, so no mail is left out.

#### Scenario: A moved mail

- **WHEN** a mail was moved from `INBOX` to `INBOX/General` and Thunderbird hasn't compacted `INBOX` yet
- **THEN** search lists the mail once, in `INBOX/General`

#### Scenario: A mail the index misses

- **WHEN** no folder's index points to a mail that its mbox file holds twice
- **THEN** search lists the mail once, in that folder
