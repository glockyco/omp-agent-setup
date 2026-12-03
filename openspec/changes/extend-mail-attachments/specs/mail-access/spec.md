# Spec Delta

## ADDED Requirements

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

- **WHEN** an agent on the Mac saves the attachments of a mail in Thunderbird's copy of the SCCH mailbox
- **THEN** the folder holds the attachments

#### Scenario: Save a private attachment

- **WHEN** an agent saves the attachments of a Fastmail mail
- **THEN** the folder holds the attachments

### Requirement: Saved files stay in their folder

`save` SHALL write only inside the named folder, using each attachment's file name without any directory part. It SHALL NOT overwrite an existing file and SHALL write the new file under a free name instead. When the folder doesn't exist, a named attachment doesn't exist, or a backend holds no content for an attachment, `save` SHALL say so and name it.

#### Scenario: An attachment name with a path

- **WHEN** a mail carries an attachment named `../../.bashrc`
- **THEN** `save` writes `.bashrc` inside the named folder and nothing outside it

#### Scenario: A file of the same name exists

- **WHEN** the folder already holds `report.pdf` and the mail carries `report.pdf`
- **THEN** the existing file is unchanged
- **AND** the new file is written under another name, which the result lists

#### Scenario: Thunderbird holds only the headers

- **WHEN** Thunderbird's copy holds a mail without the content of its attachments
- **THEN** the result names the attachments it couldn't save and says that Thunderbird hasn't downloaded them

### Requirement: Inline attachments marked

`read` and `thread` SHALL mark each attachment that the mail's HTML body shows inline through its content id, and SHALL still list it.

#### Scenario: A mail with a signature

- **WHEN** an agent reads an SCCH mail whose signature shows four logos and that carries one PDF
- **THEN** the result lists the four logos marked as inline and the PDF without a mark

#### Scenario: A screenshot in the body

- **WHEN** a mail shows a pasted screenshot in its body
- **THEN** the screenshot is listed and marked as inline, and `save` writes it when asked for it by name

### Requirement: Forward drafts

`draft` SHALL take the id of an SCCH mail to forward. The draft SHALL carry the original's attachments, its subject with a forward prefix and its text below the agent's body, and SHALL go to the recipients the agent names. Forwarding a mail from another backend SHALL be refused, saving nothing. Nothing SHALL be sent.

#### Scenario: Forward a document

- **WHEN** an agent drafts a forward of an SCCH mail with a Word file to a colleague
- **THEN** Drafts holds a mail to the colleague with the Word file, the original's subject with a forward prefix and the original text
- **AND** nothing is sent

#### Scenario: Forward on the Mac

- **WHEN** an agent on the Mac drafts a forward of a mail in Thunderbird's copy of the SCCH mailbox
- **THEN** the draft in Drafts carries the original's attachments

#### Scenario: Forward without recipients

- **WHEN** an agent drafts a forward without naming recipients
- **THEN** the result says that a forward needs recipients and nothing is saved

#### Scenario: Forward a private mail

- **WHEN** an agent drafts a forward of a Fastmail mail
- **THEN** the result says that only SCCH mail can be forwarded and nothing is saved

### Requirement: Search by folder and attachments

`search` SHALL take a folder text and keep only mail in folders whose path contains it, without regard to case. It SHALL take an attachments flag and keep only mail with at least one attachment that isn't inline.

#### Scenario: Search one project's folder

- **WHEN** an agent searches for `logs` in the folder `Projects\ANITA`
- **THEN** the result lists only matches from `Inbox\Projects\ANITA`

#### Scenario: Mail with documents only

- **WHEN** an agent searches for mail from Hubert with attachments
- **THEN** the result lists his mails that carry a document
- **AND** leaves out his mails whose only attachments are signature logos
