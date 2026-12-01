# Tasks

## 1. Server

- [x] 1.1 Add `attachments` and `replaces` to the `draft` schema and the `discard` tool to `TOOLS` and `Server`, check attachment paths before any backend runs, and list the draft's id, attachments and replaced draft in the result. Verify with protocol tests that the handshake lists five tools, a missing attachment saves nothing and names the path, and a replaced draft's id appears in the result.

## 2. Outlook route

- [x] 2.1 In `outlook.ps1`, add attachments to new and reply drafts, check that a draft to replace or discard is unsent and in the default Drafts folder, save before moving the earlier draft to Deleted Items, and add the `discard` operation. Pass the new fields through `OutlookBackend`. Verify with bridge tests on the requests the backend sends, keep the test that the script has no `Send` call, and on Korolev save a draft with two attachments, replace it and discard the replacement, then check Drafts and Deleted Items in Outlook.

## 3. IMAP route

- [x] 3.1 In `ImapDrafts`, attach files as MIME parts, find a draft by Message-ID in the `\Drafts` folder and move it to the `\Trash` folder with `UID MOVE`, and use that for `replaces` and `discard`. Verify with `FakeImap` tests that an attached file arrives with its name and type, that a replaced draft is moved after the append, that a Message-ID outside Drafts is refused, and update the test that lists the IMAP commands the server may use.

## 4. Rule and release

- [x] 4.1 Add one sentence to `plugin/rules/mail.md` that tells agents to revise a draft by replacing it, and raise the minor version in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json`. Verify that `bun run check:local` and `openspec validate add-mail-draft-revisions --strict` pass.

## Workflow follow-up

- Merge, tag the release and let both hosts upgrade.
- On the Mac, replace and discard a draft over IMAP after the upgrade and check Drafts and Deleted Items in Outlook on the web.
