# Spec Delta

## ADDED Requirements

### Requirement: Current SCCH mail on the Mac

On the Mac, `search`, `read`, `thread` and `save` SHALL read the SCCH mailbox as it is now, through Microsoft Graph with the server's own sign-in, without classic Outlook, Korolev or a local copy. Without a stored or valid sign-in they SHALL fail for SCCH mail, name the command that signs in again, and leave Fastmail results unaffected.

#### Scenario: A mail filed a moment ago

- **WHEN** an agent on the Mac files a mail into `Projects\ANITA` and then searches for it
- **THEN** the result lists the mail in `Inbox\Projects\ANITA`

#### Scenario: No valid sign-in

- **WHEN** an agent on the Mac searches while no sign-in is stored or the stored one has expired
- **THEN** the result holds the Fastmail matches and says that SCCH mail needs the sign-in, naming its command

### Requirement: Saved attachments stay in their folder

`save` SHALL write only inside the named folder, using each attachment's file name without any directory part. It SHALL NOT overwrite an existing file and SHALL write the new file under a free name instead. When the folder doesn't exist, a named attachment doesn't exist, or a backend holds no content for an attachment, `save` SHALL say so and name it.

#### Scenario: An attachment name with a path

- **WHEN** a mail carries an attachment named `../../.bashrc`
- **THEN** `save` writes `.bashrc` inside the named folder and nothing outside it

#### Scenario: A file of the same name exists

- **WHEN** the folder already holds `report.pdf` and the mail carries `report.pdf`
- **THEN** the existing file is unchanged
- **AND** the new file is written under another name, which the result lists

### Requirement: Outlook categories and flag in reads

`read` SHALL show an SCCH mail's categories and follow-up flag in its header. A flag SHALL be shown as due on a date, flagged without a due date, or none. Completed flags count as none. `search`, `thread` and Fastmail output SHALL remain unchanged.

#### Scenario: Read a flagged SCCH mail

- **WHEN** an agent reads an SCCH mail with the categories `Waiting` and `Reply` and a flag due on 2026-12-18
- **THEN** the header shows `categories: Waiting, Reply` and `flag: due 2026-12-18`

## MODIFIED Requirements

### Requirement: Drafts, never sending

`draft` SHALL save a new mail, a reply or a forward as a draft and return its id, subject and recipients. Replies and forwards SHALL go to the original's mailbox, and a new mail to the SCCH mailbox unless the agent names Fastmail. SCCH drafts SHALL go to the SCCH Drafts folder on the Mac and on Korolev. A reply SHALL carry the original's recipients, subject and conversation. No tool SHALL send mail.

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
- **AND** Fastmail drafts still work

#### Scenario: Reply to a private mail

- **WHEN** an agent drafts a reply to a Fastmail mail that was delivered to one of the person's Fastmail addresses
- **THEN** Fastmail's Drafts holds the reply from that address, in the original's thread
- **AND** nothing is sent

#### Scenario: A new private mail

- **WHEN** an agent drafts a new mail and names Fastmail as its mailbox
- **THEN** Fastmail's Drafts holds the mail from the configured default address

#### Scenario: No Fastmail draft token

- **WHEN** an agent drafts a reply to a Fastmail mail on a host without the Fastmail draft token
- **THEN** the result names the token's path and says that nothing was saved

### Requirement: Unreachable backends

When a backend cannot be reached, the server SHALL return the results of the other backends and name the unreachable one, the reason and the route that still works.

#### Scenario: Korolev is off

- **WHEN** an agent on the Mac searches while Korolev is off and Thunderbird isn't running
- **THEN** the result holds matches from the SCCH mailbox and from Fastmail

#### Scenario: Microsoft Graph is unreachable

- **WHEN** an agent on the Mac searches while Microsoft Graph cannot be reached
- **THEN** the result holds the Fastmail matches and names Outlook on the web as the route for SCCH mail

#### Scenario: Classic Outlook is closed

- **WHEN** an agent on Korolev searches while classic Outlook is not running
- **THEN** the `scch` backend still answers

### Requirement: Save attachments

The server SHALL offer a tool `save` that takes a mail's id, a local folder and optionally the names of attachments, and writes those attachments into the folder. Without names it SHALL write every attachment that isn't inline. It SHALL return each written file's path and work on every backend that can read the mail.

#### Scenario: Save the documents of a mail

- **WHEN** an agent saves the attachments of an SCCH mail that carries a Word file, two PDFs and four signature logos into a folder
- **THEN** the folder holds the Word file and the two PDFs under their names
- **AND** the result lists their paths

#### Scenario: Save a named inline image

- **WHEN** an agent saves an attachment by a name that `read` marks as inline
- **THEN** the folder holds that file

#### Scenario: Save on the Mac

- **WHEN** an agent on the Mac saves the attachments of an SCCH mail
- **THEN** the folder holds the attachments with the bytes the mailbox holds

#### Scenario: Save a private attachment

- **WHEN** an agent saves the attachments of a Fastmail mail
- **THEN** the folder holds the attachments

### Requirement: Forward drafts

`draft` SHALL take the id of a mail to forward. The draft SHALL be saved in the Drafts folder of the original's mailbox, SCCH or Fastmail, carry the original's attachments, its subject with a forward prefix and its text below the agent's body, and go to the recipients the agent names. Nothing SHALL be sent.

#### Scenario: Forward a document

- **WHEN** an agent drafts a forward of an SCCH mail with a Word file to a colleague
- **THEN** the SCCH mailbox's Drafts holds a mail to the colleague with the Word file, the original's subject with a forward prefix and the original text
- **AND** nothing is sent

#### Scenario: Forward on the Mac

- **WHEN** an agent on the Mac drafts a forward of an SCCH mail
- **THEN** the draft in Drafts carries the original's attachments

#### Scenario: Forward a private mail

- **WHEN** an agent drafts a forward of a Fastmail mail with a PDF
- **THEN** Fastmail's Drafts holds the forward with the PDF
- **AND** nothing is sent

#### Scenario: Forward without recipients

- **WHEN** an agent drafts a forward without naming recipients
- **THEN** the result says that a forward needs recipients and nothing is saved

### Requirement: Workbench task link on SCCH mail

`read` SHALL show `task link: [mail:: <key>]` in the header when an SCCH mail has an Internet message ID. The key SHALL follow Workbench's Mail task key identity. The link SHALL be absent for Fastmail or when the Internet message ID is absent.

#### Scenario: Copy the task link from a read

- **WHEN** an agent reads the SCCH mail with Internet message ID `AM0PR05MB12137F5DC0485020C8401DB75FF4A2@AM0PR05MB12137.eurprd05.prod.outlook.com`
- **THEN** the header shows `task link: [mail:: jshjfj5hcvan5e5ctv7tzuecma]` on the Mac and on Korolev

## REMOVED Requirements

### Requirement: Each mail once in Thunderbird's copy

**Reason**: The Mac no longer reads Thunderbird's copy. The mailbox itself holds each mail once, in its current folder.

**Migration**: None. Ids stay `scch:mid:<Message-ID>` on the Mac, so ids from earlier results still work.

### Requirement: Saved files stay in their folder

**Reason**: Its scenario for attachments that Thunderbird hadn't downloaded no longer applies. The rule continues as "Saved attachments stay in their folder".

**Migration**: None.

### Requirement: Outlook metadata on single-mail reads

**Reason**: On the Mac the categories and flag now come with the mail itself, so a read no longer shows a mail without them. The rule continues as "Outlook categories and flag in reads".

**Migration**: None.
