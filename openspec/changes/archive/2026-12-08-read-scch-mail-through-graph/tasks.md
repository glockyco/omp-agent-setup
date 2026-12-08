# Tasks

## 1. Graph backend

- [x] 1.1 Turn `GraphMail` into the `scch` backend outside Windows: folder paths from one delta listing, copies by Message-ID, MIME source for content, search with KQL or a date filter, thread by conversation, save from MIME parts, drafts and discard through `ImapDrafts`, filing as before. Verify with fake Graph tests for each tool, the KQL built from words, names, dates and attachments, folder scoping, Sync Issues left out, the limit, and a failed sign-in in search next to Fastmail.
- [x] 1.2 Remove `ThunderbirdBackend`, the mbox and Mork helpers, `thunderbirdProfile`, the freshness note and the metadata fallback, and their tests. Keep `NeverSends` pinning the write paths.

## 2. Release

- [x] 2.1 Update the `search` tool description for prefix matching on the Mac, raise the minor version, and pass the mail tests, `bun run check:local` and `openspec validate read-scch-mail-through-graph --strict`.
- [x] 2.2 On the Mac, search, read, thread, save and draft a real SCCH mail through the server in the checkout, and check that a mail filed a moment ago shows in its new folder.

## Workflow follow-up

- Merge, tag the release and let both hosts upgrade.
