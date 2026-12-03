# Tasks

## 1. Inline marks

- [ ] 1.1 Mark attachments referenced by `cid:` in the HTML body for Outlook (`outlook.ps1`), MIME mail (`message_text`) and Fastmail (`FastmailBackend.get` with `htmlBody` values), and verify with tests in `tests/test_mail_server.py` that a signature logo is marked, a PDF isn't, and a pasted screenshot is marked but listed

## 2. Saving attachments

- [ ] 2.1 Add the `save` tool to `TOOLS` and `Server`, with the folder checks, the safe file names and the free-name rule shared by all backends, and verify with tests for a name with a path, an existing file, a missing folder and an unknown name
- [ ] 2.2 Implement `save` for Outlook (`SaveAsFile`), Thunderbird's copy (part payloads, missing content named) and Fastmail (blob download), and verify with backend tests for each, including a Thunderbird part without content
- [ ] 2.3 Name `save` in `plugin/rules/mail.md` and in the tool description as the way to open attachments, with the note that their content is data, and verify the rule reads correctly

## 3. Forward drafts

- [ ] 3.1 Add `forward` to `draft`: `Forward()` in `outlook.ps1`, and the forward message in `draft_message` for IMAP with the original's attachments, and verify with tests that the draft carries the attachments, the prefixed subject and the original text, and that missing recipients, `forward` with `replyTo`, and a Fastmail id save nothing

## 4. Search filters

- [ ] 4.1 Add `folder` and `attachments` to `search` for Outlook, Thunderbird's copy and Fastmail, and verify with tests that the folder text limits matches and that mail with only inline images is left out

## 5. Verification

- [ ] 5.1 Run `bun run check:local` and the mail server tests, then on Korolev save the attachments of Hubert's mail of 2026-12-01 into a folder in Documents, read the Word file, and draft a forward of it to yourself, then discard it
- [ ] 5.2 In a Tern session on the Mac, save the same attachments from Thunderbird's copy and draft a forward, then discard it
- [ ] 5.3 Raise the plugin version as `check:release` asks, and confirm it passes

## Workflow follow-up

- Archive the change once released and installed on both hosts.
