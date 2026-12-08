# Proposal

## Why

On the Mac, `search`, `read`, `thread` and `save` use Thunderbird's local copy of the SCCH mailbox, which updates only while Thunderbird runs. Agents on the Mac work from mail that can be hours old, and a mail filed or flagged a minute ago still shows in its old folder. The server's own SCCH sign-in already reaches the mailbox through Microsoft Graph for filing, without admin approval, so it can read the mailbox as it is now.

## What Changes

- On the Mac, the `scch` backend searches, reads, threads and saves attachments through Microsoft Graph with the server's own sign-in. Drafts stay on IMAP and filing on Graph.
- Thunderbird's copy is no longer read. The mbox and index parsing, the `thunderbirdProfile` setting and the note on how old the copy is go away.
- `read` on the Mac shows categories and flag from the same request as the mail, so it no longer has a case where the mail shows without them.
- On the Mac, search uses the mailbox's own search, so a word matches the words in the subject, body and names that start with it. Classic Outlook on Korolev keeps matching it anywhere in the subject and body.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `mail-access`: the Mac route for SCCH reads, the unreachable and sign-in behaviour, and the requirements that named Thunderbird's copy.

## Impact

- `plugin/mail/server.py`: a Graph backend for SCCH on the Mac in place of `ThunderbirdBackend` and the mbox and Mork helpers.
- `tests/test_mail_server.py`: Graph fakes in place of the Thunderbird fixtures.
- Release version bump in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json`.
