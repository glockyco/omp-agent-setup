# Tasks

## 1. Server and protocol

- [x] 1.1 Add `plugin/mail/server.py` with the stdio MCP handshake, `tools/list`, `tools/call`, `resources/list` and `resources/read`, and `plugin/.mcp.json` that starts it on Windows and POSIX. Verify with a Python test that drives the server over stdio with a fake backend and checks the four tools, a resource read and the external-content marking.
- [x] 1.2 Add the configuration reader and the result format for unreachable backends. Verify with tests for a missing token file, a missing configuration and one backend failing while the other answers.

## 2. Backends

- [x] 2.1 Add `plugin/mail/outlook.ps1` for search, read, thread and draft, and the `scch` backend that runs it locally or over SSH. Verify on Korolev that searching "trailing spaces" finds Mario's reply in `Inbox\Projects\ANITA` in under 5 seconds, that the thread of the 2026-11-19 release mail lists the sent mail and both replies in order, and that a draft reply appears in Drafts. Verify with a test that the script contains no `Send` call.
- [x] 2.2 Add the `fastmail` backend over JMAP with the service-mail filter. Verify with tests on recorded JMAP answers, and on the Mac that a search finds a mail from the imported AAU mailbox and leaves out mail to a service address by default.
- [x] 2.3 Deliver the Fastmail token on Korolev at `~/.config/credentials/fastmail-token` through chezmoi in `nix-config`, as on the Mac. Verify that the `fastmail` backend answers on Korolev.

## 3. Rule, registration and documentation

- [x] 3.1 Change the rule's first paragraph to the text in design.md. The check in a fresh Tern session moves to the workflow follow-up, because it needs the installed release.
- [x] 3.2 Add the server files to `scripts/release.ts`, the plugin-load test and the release gate, name mail among the workflows in the README with Python 3 as its requirement, and raise the version to the next minor release in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json`. Verify that `bun run check:local` and `openspec validate add-mail-server --strict` pass.

## 4. Trial

- [x] 4.2 On the Mac, add the SCCH account to Thunderbird with its setup wizard and keep every folder offline, add the Thunderbird backend with tests on a recorded mbox profile, and ask a fresh Tern session the same questions as in 4.1. Verify that it answers from Thunderbird's copy and Fastmail, and that a draft is refused with a pointer to Korolev.

## Workflow follow-up

These steps follow the merge, outside this change's pull request.

- Merge, tag v0.16.0 and let both hosts upgrade.
- Verify in a fresh Tern session that the system prompt carries the new rule text.
- 4.1 With the release installed on Korolev, ask fresh Tern sessions, without mentioning mail, whether Mario agreed that HDB's trailing spaces must be fixed on HDB's side, and what Brian answered about the HDB API issues. Verify that each session uses the `mail` tools, quotes the answers and needs no PowerShell of its own.
