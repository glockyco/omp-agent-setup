# Mail access spec delta

## ADDED Requirements

### Requirement: Current SCCH mail on both hosts

On Korolev and the Mac, `search`, `read`, `thread`, `save`, `draft`, `discard` and `file` SHALL operate on the SCCH mailbox through Microsoft Graph using the mail server's own sign-in. No SCCH operation SHALL use classic Outlook, Thunderbird, IMAP or a local mailbox copy.

#### Scenario: A mail filed a moment ago

- WHEN an agent files an SCCH mail into `Projects\ANITA` on one host and reads it on the other by its Graph-backed tool id
- THEN the read shows the mail in `Inbox\Projects\ANITA` without waiting for an Outlook client to sync

#### Scenario: Korolev has no classic Outlook

- WHEN an agent on Korolev uses any SCCH mail tool with a valid sign-in and classic Outlook is not installed
- THEN the operation uses the server mailbox without starting an Outlook process

#### Scenario: An old Korolev id is reused

- WHEN an agent passes a classic Outlook item id from before the cutover
- THEN the tool says to search again for the mail before retrying
- AND no mail is changed

### Requirement: SCCH sign-in on each host

The server SHALL support browser sign-in and store the SCCH credential in that host's protected user store. It SHALL accept `Mail.ReadWrite` even with sending permissions. If sign-in is missing, expired or revoked, it SHALL report why, name the installed sign-in command and point to Outlook on the web. It SHALL not prompt inside a mail tool or affect Fastmail access.

#### Scenario: Sign in once on Korolev

- WHEN the owner runs the installed server's `sign-in` command on Korolev and signs in to SCCH in the browser
- THEN a new OMP session for that Windows user can use SCCH mail without signing in again

#### Scenario: Search without a valid sign-in

- WHEN the SCCH sign-in is missing, expired or revoked on either host and an agent searches both mailboxes
- THEN the result holds the Fastmail matches and names the SCCH sign-in command and Outlook on the web

#### Scenario: Change mail without a valid sign-in

- WHEN the sign-in is missing or rejected before an SCCH draft, discard or filing operation writes anything
- THEN the result says nothing was saved or changed and tells the owner how to sign in again
- AND no mail is sent and Fastmail drafts still work

## MODIFIED Requirements

### Requirement: Search across every mailbox

`search` SHALL take words, a sender, a recipient and a date range, each optional, and return the newest matches first from every reachable backend. Each match SHALL name its backend, folder, date, sender, recipients, subject and an id that `read` and `thread` accept. SCCH search SHALL cover all mailbox folders except Public Folders and Outlook's Sync Issues logs. The tool description SHALL state that search covers filed and sent mail.

#### Scenario: Find a filed reply

- WHEN an agent searches for "trailing spaces" and the reply is filed in `Inbox\Projects\ANITA`
- THEN the result lists that reply with its folder

#### Scenario: Search the AAU archive

- WHEN an agent searches for a sender from the imported AAU staff mailbox
- THEN the result lists the matching mails from the `fastmail` backend

#### Scenario: Find a sent mail

- WHEN an agent looks for a mail that was sent and then filed with its thread in a subfolder of the Inbox
- THEN `search` returns the filed sent mail without an agent having to select Sent Items

#### Scenario: Search by the start of a word

- WHEN an agent searches SCCH for a word that starts with `trail` in the subject or body
- THEN both hosts use the word and prefix matching provided by Graph, not the old Korolev substring matching
- AND each text term must match in the subject or body, while sender and To or Cc filters match the named address fields

### Requirement: Drafts, never sending

`draft` SHALL save a new mail, reply or forward and return its id, subject and recipients. Replies and forwards SHALL go to the original's mailbox. New mail SHALL go to SCCH unless the agent names Fastmail. On both hosts, SCCH drafts SHALL appear in the server's Drafts folder and replies SHALL stay in the original conversation. No tool SHALL send mail. The SCCH transport SHALL refuse requests outside its permitted mailbox operations before making them.

#### Scenario: SCCH grants sending permissions as well

- WHEN the SCCH sign-in grants `Mail.ReadWrite` along with `Mail.Send` or `SMTP.Send`
- THEN the server still accepts the sign-in and saves drafts for review
- AND the server code blocks a request to send a draft or send mail directly, without calling the endpoint

#### Scenario: Draft a reply

- WHEN an agent drafts a reply to a mail in the SCCH mailbox
- THEN the draft appears in the original conversation in Drafts in Outlook on the web, with the original's reply recipients and reply subject unless overridden
- AND the agent's text appears above the quoted mail and the result names the draft's id
- AND nothing is sent

#### Scenario: Draft on the Mac

- WHEN an agent on the Mac drafts an SCCH reply using a valid sign-in from before the cutover
- THEN the draft appears in Outlook on the web in the original conversation without another sign-in
- AND nothing is sent

#### Scenario: Draft on the Mac without a valid sign-in

- WHEN an agent on the Mac tries to draft SCCH mail without a valid sign-in
- THEN the result says nothing was saved and names the command that signs in again
- AND Fastmail drafts still work

#### Scenario: Reply to all

- WHEN an agent drafts an SCCH reply with `replyAll`
- THEN the draft uses the mailbox's reply-all recipients, without adding the signed-in address, unless the agent overrides the recipients

#### Scenario: Reply to a private mail

- WHEN an agent drafts a reply to a Fastmail mail that was delivered to one of the person's Fastmail addresses
- THEN Fastmail's Drafts holds the reply from that address, in the original's thread
- AND nothing is sent

#### Scenario: A new private mail

- WHEN an agent drafts a new mail and names Fastmail as its mailbox
- THEN Fastmail's Drafts holds the mail from the configured default address

#### Scenario: No Fastmail draft token

- WHEN an agent drafts a reply to a Fastmail mail on a host without the Fastmail draft token
- THEN the result names the token's path and says that nothing was saved

### Requirement: Unreachable backends

When a backend cannot be reached, the server SHALL return the results of the other backends and name the unreachable one, the reason and the route that still works.

#### Scenario: Korolev is off

- WHEN an agent on the Mac searches while Korolev is off and Thunderbird is not running
- THEN the result holds matches from the SCCH mailbox and from Fastmail

#### Scenario: Microsoft Graph is unreachable

- WHEN an agent on either host searches while the SCCH Graph route cannot be reached
- THEN the result holds the Fastmail matches and names Outlook on the web as the manual route for SCCH mail

#### Scenario: Classic Outlook is closed

- WHEN an agent searches on Korolev while classic Outlook is closed and the Mac is off
- THEN the `scch` backend still answers without opening Outlook

### Requirement: Save attachments

The server SHALL offer a tool `save` that takes a mail's id, a local folder and optionally the names of attachments, and writes those attachments into the folder. Without names it SHALL write every attachment that isn't inline. It SHALL return each written file's path and work on every backend that can read the mail.

#### Scenario: Save the documents of a mail

- WHEN an agent on either host saves the attachments of an SCCH mail that carries a Word file, two PDFs and four signature logos into a folder
- THEN the folder holds the three documents under their names, with the bytes the mailbox holds
- AND the result lists their paths

#### Scenario: Save a named inline image

- WHEN an agent saves an attachment by a name that `read` marks as inline
- THEN the folder holds that file

#### Scenario: Save on the Mac

- WHEN an agent on the Mac saves an SCCH attachment with Thunderbird and Korolev off
- THEN the local file holds the bytes from the server mailbox

#### Scenario: Save a private attachment

- WHEN an agent saves the attachments of a Fastmail mail
- THEN the folder holds the attachments

### Requirement: Forward drafts

`draft` SHALL take the id of a mail to forward. The draft SHALL be saved in the Drafts folder of the original's mailbox, carry the original's attachments, its subject with a forward prefix and its text below the agent's body, and go to the recipients the agent names. An SCCH forward draft SHALL stay in the original's conversation. Nothing SHALL be sent.

#### Scenario: Forward a document

- WHEN an agent on either host drafts a forward of an SCCH mail with a Word file to a colleague
- THEN the SCCH mailbox's Drafts holds a mail in the original conversation with the Word file, the prefixed subject and the quoted original text
- AND the draft is addressed to the colleague and nothing is sent

#### Scenario: Forward on the Mac

- WHEN an agent on the Mac drafts an SCCH forward with documents and inline images in the original
- THEN the draft in Drafts carries both kinds of attachment

#### Scenario: Forward a private mail

- WHEN an agent drafts a forward of a Fastmail mail with a PDF
- THEN Fastmail's Drafts holds the forward with the PDF
- AND nothing is sent

#### Scenario: Forward without recipients

- WHEN an agent drafts a forward without naming recipients
- THEN the result says that a forward needs recipients and nothing is saved

### Requirement: File SCCH mail

`file` SHALL take the id of an SCCH mail and at least one change: a folder under the Inbox, categories to add or remove, a follow-up due date (`due`, as YYYY-MM-DD) or a request to clear the flag (`unflag`). It SHALL return the mail's id, subject, folder, categories and flag, on the Mac and on Korolev. A folder is relative to the Inbox, such as `Projects\ANITA`, and `Inbox` names the Inbox itself. `file` SHALL NOT delete or send mail.

#### Scenario: File a mail with its project

- WHEN an agent files a mail from the Inbox into `Projects\ANITA`
- THEN the mail is in `Inbox\Projects\ANITA` and no longer in the Inbox
- AND the result names the folder and an id that `read` accepts

#### Scenario: Clear a category

- WHEN an agent removes the category `Waiting` from a sent mail that carries it
- THEN Outlook shows the mail without `Waiting` and with its other categories
- AND the mail stays in its folder

#### Scenario: File on the Mac

- WHEN an agent on the Mac or Korolev files an SCCH mail after signing in
- THEN Outlook on the web shows the mail in the folder with the changed categories

#### Scenario: A folder that doesn't exist

- WHEN an agent names a folder under the Inbox that doesn't exist
- THEN the result says which part of the path is missing
- AND the mail, its categories and its flag are unchanged

#### Scenario: Mail that can't be filed

- WHEN an agent gives the id of a draft or of a Fastmail mail to `file`
- THEN the result says that only SCCH mail outside Drafts can be filed
- AND nothing is moved or changed

#### Scenario: Set or clear a flag without moving the mail

- WHEN an agent gives a due date or asks to clear the flag without giving a folder
- THEN Outlook shows the flag with that due date or with the flag cleared, respectively
- AND `file` and a later `read` report that flag state

#### Scenario: An invalid flag change

- WHEN an agent gives an invalid due date or asks to set a due date and clear the flag in the same call
- THEN `file` refuses and nothing changes

#### Scenario: The move fails after a category or flag change

- WHEN the server changes the categories or flag but the move fails
- THEN the result reports the changes that took effect and the move failure

### Requirement: Workbench task link on SCCH mail

`read` SHALL show `task link: [mail:: <key>]` in the header when an SCCH mail has an Internet message ID. It SHALL take that value from Graph's `internetMessageId` and use the unchanged Workbench Mail task key. The link SHALL be absent for Fastmail or when the Internet message ID is absent.

#### Scenario: Copy the task link from a read

- WHEN an agent reads the SCCH mail with Internet message ID `AM0PR05MB12137F5DC0485020C8401DB75FF4A2@AM0PR05MB12137.eurprd05.prod.outlook.com`
- THEN the header shows `task link: [mail:: jshjfj5hcvan5e5ctv7tzuecma]` on the Mac and on Korolev, even after the mail moves

## REMOVED Requirements

### Requirement: Current SCCH mail on the Mac

Reason: The Mac-only requirement is replaced by the Graph and sign-in requirements for both hosts and all SCCH operations.

Migration: Keep using the same mail tools. Sign in on Korolev and search again if an earlier result contains a classic Outlook item id.
