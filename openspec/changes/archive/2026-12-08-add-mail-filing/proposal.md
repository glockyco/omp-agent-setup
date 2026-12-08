# Proposal

## Why

Agents can read SCCH mail but can't file it. A mail that a vault task has taken over stays in the Inbox, where Workbench keeps offering it as new, and a mail whose `Waiting` category no longer applies keeps its follow-up on Home. Both had to be fixed by hand in Outlook.

## What Changes

- A new tool `file` moves an SCCH mail into a folder under the Inbox, such as `Projects\ANITA`, and adds or removes Outlook categories, such as `Waiting`.
- `file` refuses drafts, Fastmail mail, folders outside the Inbox and folders that don't exist. It never deletes or sends mail.
- On the Mac, `file` uses the existing SCCH sign-in through Microsoft Graph, because Exchange's IMAP doesn't show Outlook categories. On Korolev, it uses classic Outlook.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `mail-access`: the server offers seven tools, and `file` moves SCCH mail within the Inbox and changes its categories.

## Impact

- `plugin/mail/server.py`: the `file` tool, a Graph route on the Mac that shares the SCCH sign-in with IMAP drafts.
- `plugin/mail/outlook.ps1`: the `file` operation through classic Outlook.
- `tests/test_mail_server.py` and `tests/release_gate.py`: protocol, Outlook bridge, Graph and tool-list tests.
- Release version bump in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json`.
