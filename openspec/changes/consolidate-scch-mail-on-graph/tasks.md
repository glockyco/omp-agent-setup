# Tasks

## 1. Sign-in and credentials

- [x] 1.1 Request Graph `Mail.ReadWrite` at sign-in and refresh without requesting send scopes. Keep the loopback browser flow, PKCE, state and rotated token storage. Test that the server accepts the SCCH grant with additional scopes and refuses an invalid callback.
- [x] 1.2 Add the Windows per-user DPAPI store and retain the Mac Keychain item. Verify that a new Windows process for the same user can read a rotated credential from a disposable profile and that the file holds ciphertext. Keep the locked-Keychain coverage and test missing, unreadable and expired credentials without exposing secrets or prompting from a tool. Document initial sign-in, renewal, the Windows credential location and the Outlook on the web fallback in the README.

## 2. Shared reads and filing

- [x] 2.1 Update `GraphQueries` and `GraphReading` to cover subject and body prefixes, combined sender and To or Cc filters, sent and filed mail, exact date bounds, paginated folders, newest results and no inline-only attachment matches. Update `search` and its argument descriptions and the README for Graph's search behavior on both hosts. Keep partial results and the draft `to` and `replaces` guidance. Reconcile this with task 2.5 from `feat/revise-agent-instructions` when the second change lands.
- [x] 2.2 Keep thread lookup and MIME-based `read` and `save`. Verify thread order, inline labels, named inline saves, byte equality, missing content and no overwrites. Move the known Workbench hash assertion to the Graph read tests and assert the literal key from the accepted spec, no key without `internetMessageId` and no key for Fastmail. Test that old Korolev ids prompt a new search and that Graph can address a message without an Internet message ID.
- [x] 2.3 Reuse Graph filing for folder resolution, category changes and flags. Migrate remaining COM-only cases to `GraphFiling`, including refusal of invalid folders, drafts and ambiguous ids, readable ids after moves and reporting partial success. Verify winter and summer UTC due dates on native Windows and preserve the existing read format.

## 3. Drafts and legacy removal

- [x] 3.1 Implement Graph draft creation, replies, reply-all and forwards. Replace the IMAP-backed `GraphDrafts` tests with shared mailbox behavior tests for conversation identity, defaults and overrides, quoted content, original forward attachments and usable draft ids. Verify local attachments keep their names and bytes with both Graph upload paths. Test that an unreadable path creates nothing and that a failed upload reports any incomplete draft left in Drafts.
- [x] 3.2 Use the same Drafts-only Graph guard for discard, replacement and partial-draft cleanup. Migrate the corresponding IMAP and COM behavior cases to cover valid ids from `draft` and `search`, refusal of sent and received mail and copies outside Drafts, an earlier draft that leaves Drafts, and a failed replacement move. Assert that the completed new draft exists before the old one moves to Deleted Items. Retain the tool descriptions for what is replaced or discarded.
- [x] 3.3 Switch Windows to `GraphBackend` and remove `OutlookBackend`, `plugin/mail/outlook.ps1`, `ImapDrafts`, the IMAP-only MIME draft code and their transport fixtures. Remove the obsolete script presence check in `scripts/release.ts` and the matching negative case in `tests/release-tree.unit.test.ts`. Keep the declared Python launcher and credential-free discovery checks in `tests/release_gate.py`. Verify with `python -m unittest discover -s tests -p test_mail_server.py` and `bun test tests/release-tree.unit.test.ts`.
- [x] 3.4 Guard Graph requests by method, host and path before opening the connection. Test that the transport rejects sending actions, including sending a saved draft, even with a token that has send scopes. Keep Fastmail JMAP unchanged.

## 4. Candidate acceptance

- [ ] 4.1 Run the installed candidate's documented `sign-in` command on Korolev in a desktop session through `skill://tern`, letting the owner complete the SCCH browser sign-in. Verify that the candidate accepts the `Mail.ReadWrite` grant with additional scopes and a new OMP session reuses the sign-in. Verify the Mac candidate can reuse its Keychain sign-in. Treat a blocked grant as a release blocker, not a reason to keep IMAP.
- [ ] 4.2 Trial the documented setup and Graph behavior on the candidate before release. In the actual host, use owner-approved test mail to verify prefix searches, reply-all and forward conversation membership and attachments, Drafts-only discard and the filing and flag round trip in Outlook on the web. Keep desktop mail clients closed, do not send mail, and record only evidence that omits private mail content and credentials. Fix any mismatch before release.

## Workflow follow-up

- Sync the accepted `mail-access` spec, archive this change and prepare the runtime release with matching version bumps. Follow `AGENTS.md` for the required checks and publish only when authorized.
- After release, upgrade through the plugin manager and use `skill://tern` to start fresh OMP sessions on Korolev and macbook-pro. In each session, use the installed `mail` tools to search, read, open a thread, save an attachment, file test mail with category and flag changes, and create, replace and discard test drafts. Confirm the reply and forward are in the original conversation, nothing is sent, and Fastmail search still works. Check the server-side results in Outlook on the web using only the approved test mail. Record the observed results and close the Tern sessions created for the trial.
- After the trials, update the mail entry in `Projects/omp-agent-setup.md` through `skill://notes`. Replace the obsolete host split with the verified Graph route and sign-in on both hosts, keep the Fastmail description, and back up the vault as the skill directs.
