# Tasks

## 1. Server

- [x] 1.1 Add the `file` tool to `TOOLS` and `Server`: refuse Fastmail ids, an empty request, category names with `,` or `;` and a name both added and removed, split the folder into parts relative to the Inbox, and report the mail's id, subject, folder and categories. Verify with protocol tests that the handshake lists seven tools, a Fastmail id is refused and the backend gets the folder parts.

## 2. Outlook route

- [x] 2.1 In `outlook.ps1`, add the `file` operation: refuse drafts, resolve the folder under the Inbox by name, change categories with the list separator, save, then move and return the new EntryID. Pass the request through `OutlookBackend.file`. Verify with bridge tests on the request the backend sends and keep the test that the script has no `Send` call.

## 3. Graph route

- [x] 3.1 Move the token exchange out of `ImapDrafts` into a sign-in class with an access token per scope, and add a Graph client that finds the mail by `internetMessageId`, refuses drafts and ambiguous copies, resolves the folder under the Inbox, patches categories and moves the mail. Verify with fake Graph tests for a move, a category change, a missing folder, a draft and two copies, and pin the Graph paths the server may call in `NeverSends`.
- [x] 3.2 On the Mac, file a test mail with the server from the checkout and check folder and categories in Outlook on the web.

## 4. Release

- [x] 4.1 Add `file` to the release gate's tool list, and raise the minor version in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json`. Verify that `bun run check:local`, the mail tests and `openspec validate add-mail-filing --strict` pass.

## Workflow follow-up

- Merge, tag the release and let both hosts upgrade.
- On Korolev, file a mail into a project folder and remove a category through classic Outlook after the upgrade, and check both in Outlook.
