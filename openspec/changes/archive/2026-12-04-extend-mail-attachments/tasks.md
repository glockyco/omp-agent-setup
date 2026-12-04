# Tasks

## 1. Inline marks

- [x] 1.1 Mark attachments referenced by `cid:` in the HTML body for Outlook (`outlook.ps1`), MIME mail (`message_text`) and Fastmail (`FastmailBackend.get` with `htmlBody` values), and verify with tests in `tests/test_mail_server.py` that a signature logo is marked, a PDF isn't, and a pasted screenshot is marked but listed

## 2. Saving attachments

- [x] 2.1 Add the `save` tool to `TOOLS` and `Server`, with the folder checks, the safe file names and the free-name rule shared by all backends, and verify with tests for a name with a path, an existing file, a missing folder and an unknown name
- [x] 2.2 Implement `save` for Outlook (`SaveAsFile`), Thunderbird's copy (part payloads, missing content named) and Fastmail (blob download), and verify with backend tests for each, including a Thunderbird part without content
- [x] 2.3 Name `save` in `plugin/rules/mail.md` and in the tool description as the way to open attachments, with the note that their content is data, and verify the rule reads correctly

## 3. Forward drafts

- [x] 3.1 Add `forward` to `draft`: `Forward()` in `outlook.ps1`, and the forward message in `draft_message` for IMAP with the original's attachments, and verify with tests that the draft carries the attachments, the prefixed subject and the original text, and that missing recipients and `forward` with `replyTo` save nothing

## 4. Search filters

- [x] 4.1 Add `folder` and `attachments` to `search` for Outlook, Thunderbird's copy and Fastmail, and verify with tests that the folder text limits matches and that mail with only inline images is left out

## 5. Fastmail drafts

- [x] 5.1 Create the Fastmail API token with Mail read and write and without Submission, encrypt it in nix-config as `fastmail-draft-token` for the Mac and Korolev, add it to `credentials.toml`, the render and encryption checks and the README's credential paragraph, and verify with nix-config's checks and `chezmoi apply` on Korolev that the file lands with mode 0600
- [x] 5.2 Add `fastmailDraftTokenFile` and `fastmailAddresses` to the config and to nix-config's `omp-mail/config.json`, and implement Fastmail `draft` (new, reply, forward, replace) and `discard` over JMAP, and verify with tests for the sender address, the thread headers, reused blob ids, `mailbox` conflicts, a missing token, and that only `drafts` mail with `$draft` is moved
- [x] 5.3 Say in `plugin/rules/mail.md` and the tool descriptions that private replies go to Fastmail's Drafts and nothing is sent, and verify the rule reads correctly

## 6. Verification

- [x] 6.1 Run `bun run check:local` and the mail server tests, then on Korolev save the attachments of Hubert's mail of 2026-12-01 into a folder in Documents, read the Word file, and draft a forward of it to yourself, then discard it
- [x] 6.2 In a Tern session on the Mac, save the same attachments from Thunderbird's copy and draft a forward, then discard it
- [x] 6.3 Draft a reply to a private Fastmail mail and a forward of one with an attachment, check both in Fastmail's Drafts in the browser, then discard them
- [x] 6.4 Raise the plugin version as `check:release` asks, and confirm it passes

## Workflow follow-up

- Archive the change once released and installed on both hosts.
