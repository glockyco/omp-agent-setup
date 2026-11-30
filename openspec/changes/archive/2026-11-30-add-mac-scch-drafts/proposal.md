# Proposal

## Why

On the Mac, the `mail` server's `draft` tool refuses SCCH drafts and hands the agent's text back for pasting, because its `scch` backend there reads Thunderbird's local copy, which can't reach the mailbox. Drafts should land in the SCCH mailbox from either host.

## What Changes

- On the Mac, `draft` saves new mails and replies in the SCCH mailbox's Drafts folder over IMAP, so they show up in Outlook, Outlook on the web and Thunderbird. Nothing is ever sent.
- A one-time browser sign-in on the Mac gives the server its own refresh token for the SCCH mailbox. It signs in under Thunderbird's public Microsoft app registration, which SCCH already allows without admin approval, and keeps the token in the macOS keychain.
- Without a valid sign-in, `draft` on the Mac says how to sign in again and still returns nothing sent. Searching and reading keep using Thunderbird's copy and never need the sign-in.
- Korolev keeps saving drafts through Outlook.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `mail-access`: drafts work on the Mac, and the Mac's `scch` backend no longer refuses them.

## Impact

`plugin/mail/server.py` and its tests and the plugin version (0.18.0). The README no longer describes the mail server, so the draft's error message names the sign-in command. The Mac needs no new package: the server uses Python's standard library and the `security` command for the keychain.
