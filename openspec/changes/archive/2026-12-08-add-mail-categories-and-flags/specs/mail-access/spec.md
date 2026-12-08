# Spec Delta

## MODIFIED Requirements

### Requirement: File SCCH mail

`file` SHALL take the id of an SCCH mail and at least one change: a folder under the Inbox, categories to add or remove, a follow-up due date (`due`, as YYYY-MM-DD) or a request to clear the flag (`unflag`). It SHALL return the mail's id, subject, folder, categories and flag, on the Mac and on Korolev. A folder is relative to the Inbox, such as `Projects\ANITA`, and `Inbox` names the Inbox itself. `file` SHALL NOT delete or send mail.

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
- **AND** the mail, its categories and its flag are unchanged

#### Scenario: Mail that can't be filed

- **WHEN** an agent gives the id of a draft or of a Fastmail mail to `file`
- **THEN** the result says that only SCCH mail outside Drafts can be filed
- **AND** nothing is moved or changed

#### Scenario: Set or clear a flag without moving the mail

- **WHEN** an agent gives a due date or asks to clear the flag without giving a folder
- **THEN** Outlook shows the flag with that due date or with the flag cleared, respectively
- **AND** `file` and a later `read` report that flag state

#### Scenario: An invalid flag change

- **WHEN** an agent gives an invalid due date or asks to set a due date and clear the flag in the same call
- **THEN** `file` refuses and nothing changes

#### Scenario: The move fails after a category or flag change

- **WHEN** the server changes the categories or flag but the move fails
- **THEN** the result reports the changes that took effect and the move failure

## ADDED Requirements

### Requirement: Outlook metadata on single-mail reads

`read` SHALL show an SCCH mail's categories and follow-up flag in its header. A flag SHALL be shown as due on a date, flagged without a due date, or none. Completed flags count as none. On the Mac, unavailable Outlook metadata SHALL NOT prevent reading the local mail. `search`, `thread` and Fastmail output SHALL remain unchanged.

#### Scenario: Read a flagged SCCH mail

- **WHEN** an agent reads an SCCH mail with the categories `Waiting` and `Reply` and a flag due on 2026-12-18
- **THEN** the header shows `categories: Waiting, Reply` and `flag: due 2026-12-18`

#### Scenario: A local mail without Outlook metadata

- **WHEN** an agent on the Mac reads a local SCCH mail and Outlook metadata is unavailable
- **THEN** the result still holds the mail's text and attachments
- **AND** its header says the categories and flag are unknown and gives a short reason

### Requirement: Workbench task link on SCCH mail

`read` SHALL show `task link: [mail:: <key>]` in the header when an SCCH mail has an Internet message ID. The key SHALL follow Workbench's Mail task key identity. The link SHALL remain available when Outlook metadata is unavailable and SHALL be absent for Fastmail or when the Internet message ID is absent.

#### Scenario: Copy the task link from a read

- **WHEN** an agent reads the SCCH mail with Internet message ID `AM0PR05MB12137F5DC0485020C8401DB75FF4A2@AM0PR05MB12137.eurprd05.prod.outlook.com`
- **THEN** the header shows `task link: [mail:: jshjfj5hcvan5e5ctv7tzuecma]` on the Mac and on Korolev
