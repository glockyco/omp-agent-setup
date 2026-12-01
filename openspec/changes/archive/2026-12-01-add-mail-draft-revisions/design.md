# Design

## Context

`draft` reaches the SCCH mailbox by two routes. On Windows, `outlook.ps1` drives classic Outlook through COM and returns the draft's EntryID. On the Mac, `ImapDrafts` appends a built message to the Drafts folder over IMAP and returns `scch:mid:<Message-ID>`, which is also the id that Thunderbird's copy gives to the same mail. Both routes must keep the server's guarantee that nothing is ever sent.

## Goals / Non-Goals

**Goals:**

- One copy in Drafts per mail that an agent revises.
- The same arguments and refusals on both routes.

**Non-Goals:**

- Editing a draft in place. A replacement is a new draft, so edits made in Outlook to the earlier draft are lost, and the tool description says so.
- Attachments from URLs, OneDrive links or other mails. Only local files are attached.
- Deleting mail outside Drafts or deleting it permanently.

## Decisions

### Replace means save, then discard

`draft` with `replaces` checks the earlier draft first, saves the new draft, and then moves the earlier one to Deleted Items. Updating the earlier item in place would need to know where the agent's text ends in a reply that quotes the original, and Outlook and IMAP differ in what can be changed on an existing item. Saving first means that a failure between the two steps leaves two drafts, never none. The result names both ids so that the agent can discard the earlier one when the second step failed.

### A draft is an unsent mail in the Drafts folder

Outlook: the item's parent folder has the EntryID of the default Drafts folder (`GetDefaultFolder(16)`) and `Sent` is false. IMAP: the Message-ID is found by `UID SEARCH HEADER Message-ID` in the folder that carries the `\Drafts` attribute. Checking the folder rather than a flag keeps received and sent mail out of reach of `discard`, whatever their flags say.

### Discarding moves to Deleted Items

Outlook's `MailItem.Delete()` moves an item to Deleted Items. Over IMAP, `UID MOVE` moves the found message to the folder with the `\Trash` attribute. Exchange Online advertises `MOVE`. Both routes keep the draft restorable in Outlook, so a wrong id costs one restore, not the mail.

### Attachments are checked by the server

`Server.draft` resolves each path to an absolute path and refuses the draft when one is not a readable file, before any backend runs. Outlook adds each file with `Attachments.Add(path)`. IMAP adds each file as a MIME part with the type that `mimetypes` guesses from its name, `application/octet-stream` otherwise.

### Results carry ids

The `draft` result lists the draft's id and its attachments, and names the replaced draft. `discard` names the subject and id of the draft it moved. The mail rule tells agents to pass that id as `replaces` when they revise a draft.

## Risks / Trade-offs

- [An agent replaces a draft that the person edited in Outlook] → The tool description says that a replacement discards edits made to the earlier draft, and the earlier draft stays in Deleted Items.
- [The move after a successful save fails] → The result says that the earlier draft is still in Drafts and names its id, so `discard` can retry.
- [A large attachment makes Outlook slow to save] → The existing 60-second limit for one Outlook call stays, and a timeout is reported as before.
