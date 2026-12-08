# Spec Delta

## MODIFIED Requirements

### Requirement: Discoverable mail server

The plugin SHALL declare a local MCP server `mail` that OMP discovers from the installed plugin in any working directory. It SHALL offer the tools `search`, `read`, `thread`, `save`, `draft`, `discard` and `file`, and SHALL offer each thread as a resource.

#### Scenario: Start a session

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `mail` server's seven tools are listed in the session
- **AND** OMP discovers the thread resource template `mail://{backend}/thread/{id}`

#### Scenario: Verify mail discovery without mailbox access

- **WHEN** the installed-release gate starts OMP with the manager-installed local server
- **THEN** it observes the tools and thread resource template through OMP's live discovery
- **AND** it invokes no mail tool and reads no thread
- **AND** an unusable launcher fails discovery even when the declaration is present

## ADDED Requirements

### Requirement: File SCCH mail

`file` SHALL take the id of an SCCH mail with a folder under the Inbox, categories to add or categories to remove. It SHALL move the mail into the folder, change its Outlook categories and return its id, subject, folder and categories, on the Mac and on Korolev. A folder is given relative to the Inbox, such as `Projects\ANITA`, and `Inbox` names the Inbox itself. `file` SHALL NOT delete or send mail.

#### Scenario: File a mail with its project

- **WHEN** an agent files a mail from the Inbox into `Projects\ANITA`
- **THEN** the mail is in `Inbox\Projects\ANITA` and no longer in the Inbox
- **AND** the result names the folder and an id that `read` accepts

#### Scenario: Clear a category

- **WHEN** an agent removes the category `Waiting` from a sent mail that carries it
- **THEN** Outlook shows the mail without `Waiting` and with its other categories
- **AND** the mail stays in its folder

#### Scenario: File on the Mac

- **WHEN** an agent on the Mac files an SCCH mail after the one-time sign-in
- **THEN** Outlook on the web shows the mail in the folder with the changed categories

#### Scenario: A folder that doesn't exist

- **WHEN** an agent names a folder under the Inbox that doesn't exist
- **THEN** the result says which part of the path is missing
- **AND** the mail and its categories are unchanged

#### Scenario: Mail that can't be filed

- **WHEN** an agent gives the id of a draft or of a Fastmail mail to `file`
- **THEN** the result says that only SCCH mail outside Drafts can be filed
- **AND** nothing is moved or changed
