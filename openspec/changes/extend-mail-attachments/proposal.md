# Proposal

## Why

Agents can see the names of a mail's attachments but can't open them. Checking documents someone sent, such as a portrait text and its designs, meant driving classic Outlook through COM by hand, which works only on Korolev. Signature logos also appear as attachments on almost every SCCH mail, so real attachments are easy to miss, and a document can't be passed on without saving and reattaching it. Private mail can't be answered at all, because the Fastmail backend reuses a token that may only read.

## What Changes

- A new `save` tool writes a mail's attachments into a folder the agent names and returns their paths, on every backend.
- `read` and `thread` mark attachments that the mail's HTML body shows inline, such as signature logos. They still list them, and `save` can still write them.
- `draft` can write a forward that carries the original's attachments.
- `draft` and `discard` work for Fastmail too: replies and forwards of private mail go to Fastmail's Drafts, and a new mail can name Fastmail as its mailbox. They use a second Fastmail token that may write mail but not send it.
- `search` can be limited to folders whose path contains a given text, and to mail with attachments that aren't inline.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `mail-access`: adds saving attachments, inline marks, forward drafts, Fastmail drafts and the two search filters.

## Impact

- `plugin/mail/server.py`: the tool list, the `save` tool, attachment parts for Thunderbird's copy and Fastmail, forward drafts over IMAP, Fastmail drafts over JMAP, and the search filters.
- `plugin/mail/outlook.ps1`: the `save` operation, inline marks, `Forward()` and the search filters for classic Outlook.
- `tests/test_mail_server.py`: tests for each new behavior.
- `plugin/rules/mail.md`: names `save` for opening attachments and says that private drafts go to Fastmail.
- `nix-config`: a new encrypted credential `fastmail-draft-token` for the Mac and Korolev, with its checks and the README's credential paragraph.
- No new dependency. Nothing gains a way to send mail.
