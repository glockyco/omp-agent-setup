# Spec Delta

## MODIFIED Requirements

### Requirement: Discoverable mail server

The plugin SHALL declare a local MCP server `mail` that OMP discovers from the installed plugin in any working directory. It SHALL offer the tools `search`, `read`, `thread`, `draft` and `discard`, and SHALL offer each thread as a resource.

#### Scenario: Start a session

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `mail` server's five tools are listed in the session

### Requirement: Drafts, never sending

`draft` SHALL save a new mail or a reply as a draft in the SCCH mailbox's Drafts folder on the Mac and on Korolev, and return its id, subject and recipients. A reply draft SHALL carry the original's recipients, subject and conversation, so that mail clients show it in the original's thread. No tool SHALL send mail. The `fastmail` backend SHALL refuse drafts and say that its token can only read.

#### Scenario: Draft a reply

- **WHEN** an agent drafts a reply to a mail in the SCCH mailbox
- **THEN** the draft appears in Outlook's Drafts with the original recipients and subject
- **AND** the result names the draft's id
- **AND** nothing is sent

#### Scenario: Draft on the Mac

- **WHEN** an agent on the Mac drafts a reply to an SCCH mail after the one-time sign-in
- **THEN** the draft appears in the SCCH mailbox's Drafts folder in Outlook on the web, in the original's conversation
- **AND** nothing is sent

#### Scenario: Draft on the Mac without a valid sign-in

- **WHEN** an agent on the Mac drafts while no sign-in is stored or the stored one has expired
- **THEN** the result says that nothing was saved and names the command that signs in again
- **AND** searching and reading SCCH mail still work

## ADDED Requirements

### Requirement: Draft attachments

`draft` SHALL attach each local file it is given, under the file's name. When a file does not exist or cannot be read, `draft` SHALL save nothing and name the file.

#### Scenario: Attach a report and a receipt

- **WHEN** an agent drafts a mail with the paths of a spreadsheet and a PDF
- **THEN** the draft in Drafts carries both files under their names

#### Scenario: A path is wrong

- **WHEN** an agent drafts a mail with a path that names no file
- **THEN** the result names that path and says that nothing was saved
- **AND** Drafts holds no new draft

### Requirement: Replace a draft

`draft` SHALL take the id of an earlier draft to replace. It SHALL save the new draft first and then move the earlier one to Deleted Items, so that Drafts holds one copy. When the id names no unsent mail in the SCCH mailbox's Drafts folder, `draft` SHALL save nothing and say why.

#### Scenario: Revise a draft

- **WHEN** an agent drafts a mail with the id of the draft it saved before
- **THEN** Drafts holds the new draft and not the earlier one
- **AND** the earlier draft is in Deleted Items

#### Scenario: Replace a received mail

- **WHEN** an agent gives the id of a mail in the Inbox as the draft to replace
- **THEN** the result says that only drafts can be replaced
- **AND** nothing is saved, moved or sent

### Requirement: Discard a draft

`discard` SHALL move an unsent mail in the SCCH mailbox's Drafts folder to Deleted Items by its id and say which draft it moved. It SHALL refuse every other mail and say why.

#### Scenario: Discard a stale draft

- **WHEN** an agent discards a draft by the id that `draft` or `search` returned
- **THEN** the draft is no longer in Drafts and is in Deleted Items

#### Scenario: Discard a sent mail

- **WHEN** an agent gives the id of a mail in Sent Items to `discard`
- **THEN** the result says that only drafts can be discarded
- **AND** the mail stays where it is
