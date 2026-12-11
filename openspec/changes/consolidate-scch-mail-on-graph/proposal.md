# Proposal

## Why

Korolev reads a local copy through classic Outlook, whose COM interface can send mail and has no successor in new Outlook. Using Microsoft Graph on both hosts gives agents the mailbox as it is on the server, makes sending impossible with the server's token, and replaces three routes with one implementation and one set of tests.

## What Changes

- Route all seven SCCH operations through Microsoft Graph with the mail server's own sign-in on Korolev and the Mac. Remove the classic Outlook COM bridge and the SCCH IMAP draft path, with no fallback to either.
- Save new mail, replies and forwards in SCCH Drafts without sending. Keep replies and forwards in the original conversation, and move only unsent mail in Drafts to Deleted Items when discarding or replacing it.
- BREAKING: Sign in once on Korolev. SCCH search uses the same server-side word and address matching on both hosts instead of Korolev's substring search. Search again to replace old Outlook item IDs. Workbench task links do not change.
- Keep Fastmail routes unchanged. Leave the COM reader in `obsidian-workbench/src/mail/outlook.ts` for a separate Workbench change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `mail-access`: Use the server's Graph sign-in for every SCCH operation on both hosts, with the same search behavior, draft safeguards and recovery instructions.

## Impact

- `plugin/mail/server.py`, the removed `plugin/mail/outlook.ps1`, the mail tests, the release payload checks, the README and the tool descriptions.
- The server still uses Thunderbird's public client ID. If SCCH IT blocks it, both hosts lose agent access to SCCH mail at once. Today Korolev can still use classic Outlook. Use Outlook on the web manually in that case. A separate app registration needs SCCH admin approval.
- Task 2.5 of the Mac branch `feat/revise-agent-instructions` also changes the mail tool descriptions in `plugin/mail/server.py`. Land that edit first and build on it so the descriptions cover both changes.
