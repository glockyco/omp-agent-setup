# Proposal

## Why

The `draft` tool can only create drafts. An agent that revises a mail leaves one stale copy in Drafts per revision, it cannot remove a draft it saved by mistake, and it cannot attach the documents a mail is about, such as a travel expense report and its receipts.

## What Changes

- `draft` returns the id of the draft it saved.
- `draft` takes the id of an earlier draft to replace. The new draft is saved first and the earlier one is removed only after that, so a failed save keeps the earlier draft.
- `draft` takes local file paths to attach. A missing or unreadable file refuses the draft before anything is saved.
- A new tool `discard` removes a draft by its id.
- Replacing and discarding act only on unsent mail in the SCCH mailbox's Drafts folder and move it to Deleted Items, where Outlook can restore it. Any other mail is refused.
- The mail rule tells agents to revise a draft by replacing it instead of saving another one.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `mail-access`: the server offers five tools, drafts return their id, take attachments and can replace an earlier draft, and `discard` removes a draft.

## Impact

- `plugin/mail/server.py`: tool schemas, the `draft` result, the new `discard` tool, and the IMAP drafts route on the Mac.
- `plugin/mail/outlook.ps1`: attachments, replacing and discarding through classic Outlook.
- `plugin/rules/mail.md`: one sentence on revising drafts.
- `tests/test_mail_server.py`: protocol, Outlook bridge and IMAP tests.
- Release version bump in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json`.
