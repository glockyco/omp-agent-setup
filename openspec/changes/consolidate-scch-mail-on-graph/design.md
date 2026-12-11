# Design

## Context

`plugin/mail/server.py` selects `OutlookBackend` on Windows. Its PowerShell bridge opens classic Outlook through COM for each call and queries the local mailbox. On the Mac, `GraphBackend` already reads and files server mail and delegates draft writes to `ImapDrafts`. The Mac command `python <installed server.py> sign-in` opens the system browser with an OAuth authorization code flow, PKCE, a state check and a loopback callback. It currently requests IMAP at sign-in and stores the address and refresh token in the `omp-mail-scch` Keychain item. The same refresh token is exchanged for Graph access.

## Goals / Non-Goals

- Use one SCCH backend with one set of mailbox behavior tests. Differences between hosts belong in credential storage and native time zone conversion, not the mail operations.
- Keep the seven tool names, argument names, Fastmail JMAP routes and Workbench task-link identity. Do not retain the old routes for compatibility or change the separate Workbench COM reader.

## Decisions

### Accept the Graph grant and restrict the requests in code

Construct `GraphBackend` on both hosts. Request delegated `https://graph.microsoft.com/Mail.ReadWrite offline_access` at authorization and refresh. Request `openid email` at authorization for account identity. On Korolev, the SCCH sign-in returned the scopes the tenant already granted to Thunderbird's client ID, including `Mail.Send` and `SMTP.Send`, even though the server did not request either. Accept a token that grants `Mail.ReadWrite` without rejecting its other scopes.

Check the method, host and path at the last point before each Graph request is sent. Allow only the listed mailbox lookups, draft actions, message updates, attachments and moves. Allow attachment upload `PUT` requests only to Outlook upload sessions returned by Graph, without the Graph bearer token. Do not follow redirects. Block `send`, `sendMail`, `reply`, `replyAll`, `forward` and any other request not on the list. Draft creation actions such as `createReply` are separate from sending. The code, not the token, enforces that the server never sends.

SCCH IMAP does only Drafts discovery, draft lookup, APPEND and MOVE. Graph provides all four through well-known folders, message lookup, draft creation and message move. The existing Graph reads and writes and the separate Fastmail JMAP routes need no IMAP operations. Remove the IMAP token scope, client and MIME draft builder used only there. Keep the MIME reader and helpers still used by Graph or Fastmail. Remove the COM bridge, its adapter and its release payload check rather than keeping either route available.

### Sign in through the desktop and store credentials per host

Keep the Mac's browser authorization flow, bounded wait and callback bound only to localhost. Keep its existing Keychain item and reuse a valid refresh token if it still yields a Graph token. On Korolev, run `python "<installed plugin path>\mail\server.py" sign-in` in a desktop Tern session as the same Windows user who runs OMP. The owner selects the SCCH account and completes any consent and sign-in checks in the system browser. The browser and loopback listener must run on Korolev, not on the Mac. Use the actual installed launcher path and quote it in the command so the command works with spaces.

Store the address and rotating refresh token in `%LOCALAPPDATA%\omp-mail\scch-sign-in.dpapi`. Encrypt for the current Windows user with [DPAPI](https://learn.microsoft.com/en-us/windows/win32/api/dpapi/nf-dpapi-cryptprotectdata) and replace the file atomically with ciphertext. Use the native API from Python, with no machine-wide protection, PowerShell subprocess, extra tool or write under `~/.omp`. Do not put credentials in configuration, command arguments, logs or mail tool results. The sign-in command saves the credential only after a successful exchange. Keep access tokens in memory and persist a rotated refresh token in the same store.

Keep discovery independent of credentials. A missing credential, refused refresh or invalidated Graph authorization reports the cause and the installed sign-in command. A locked Keychain or unreadable Windows store reports the store error rather than saying there was no sign-in. A network or service failure points to Outlook on the web without telling the owner that a valid credential expired. Search preserves available Fastmail results. Neither a tool nor a thread resource opens the browser. Reports distinguish a refused write from an interrupted write whose outcome cannot be confirmed.

### Keep server search and distinguish the two kinds of id

Use the existing paginated Graph folder listing to label and scope results. Keep sent and filed mail searchable without selecting a folder. Exclude Public Folders and Sync Issues logs. A folder filter still matches the path without regard to case and accepts either separator. Keep the inclusive `since` and exclusive `until` checks, the per-backend limit and the non-inline attachment filter. Use exact `receivedDateTime` bounds for listings without KQL. For KQL use the widened day bounds, then apply the exact bounds before counting matches. [Graph sorts text-search candidates by sent time and caps them at 1,000](https://learn.microsoft.com/en-us/graph/search-query-parameter#use-search-on-message-collections). Order qualifying candidates by the received time shown in results before applying the limit where those orders can differ. Keep filtering on the server and do not fetch each candidate's body or simulate the old COM scan.

Classic Outlook used substring filters for each subject or body word and for name and address fragments. Use Graph's indexed word and prefix matching on both hosts. Explicitly scope each safely escaped free-text term to subject or body because Graph's unqualified search also includes From. Require all text terms and use Graph `from`, `to` and `cc` filters for names and addresses. Document the difference and the index limits rather than promising arbitrary substring matches or immediate indexing. Direct reads and moves use server state, not the text-search index. Keep thread lookup by `conversationId` across folders, oldest first, and prefer the non-deleted copy of a message when deduplicating.

Keep `scch:mid:<Message-ID>` lookups for existing Mac ids, including IMAP-created drafts that are still in Drafts. If Graph has not assigned an `internetMessageId` to a draft or message, use a distinct MCP id backed by its [Graph immutable id](https://learn.microsoft.com/en-us/graph/outlook-immutable-id) so `draft`, `search` and the tools that consume their ids can still address it. Deduplicate thread members without a Message-ID by their Graph id rather than treating all as one. Classic Outlook EntryIDs are not interchangeable with Graph ids. Tell the agent to search again rather than adding a translator. For Workbench links use only Graph's `internetMessageId`. Keep the existing trim, angle-bracket removal, SHA-256 first 16 bytes and lowercase unpadded Base32. Never hash a Graph id or derive a link if the Internet message ID is absent.

### Use native Graph drafts and keep attachments

Create a new draft with `POST /me/messages`. Resolve the original and use `createReply`, `createReplyAll` or `createForward` on that message for the other modes. These actions let Exchange assign the conversation rather than asking it to infer one from rebuilt MIME headers. Use Graph's default reply recipients and subject, with the current `to`, `cc` and `subject` overrides. Supply forward recipients to `createForward`. Preserve the quoted body and original forward attachments that Exchange supplies. Add the owner's draft text as plain text above the quote, escaping it when inserted into HTML. Patch only the draft fields that need an update. Return the stored draft's id, recipients, subject and attachment names.

Check that all local paths can be read before creating the draft. Use [Graph's attachment endpoints](https://learn.microsoft.com/en-us/graph/outlook-large-attachments) for local additions: post a file attachment below 3 MB and use a chunked upload session for larger supported files. Keep upload URLs private and never send a Graph bearer token to the preauthorized upload URL. Name files rejected by Graph or the mailbox's limits. If finishing a draft fails, move only the newly created partial draft out of Drafts after checking it is still an unsent draft. Report it if cleanup cannot be confirmed and leave the earlier draft alone.

Keep Graph's MIME `/$value` path for `read`, `thread` and `save`. It supplies body text and attachment bytes in one request. Mark inline parts by the HTML content IDs, save named inline parts when asked and skip them by default. Keep the shared path and overwrite safeguards. Distinguish a missing attachment payload from a valid empty file instead of saving both as zero bytes.

### Check Drafts before a move and keep filing separate

For discard or replacement, require a unique match that is both `isDraft` and in the well-known Drafts folder. Refuse sent or received mail, drafts elsewhere and ambiguous matches. Move it with `POST /me/mailFolders/{draftsId}/messages/{id}/move` and set `destinationId` to Deleted Items. Use the Graph id for the freshly checked copy and the Drafts-scoped endpoint, not a mailbox-wide move that could target a message after it leaves Drafts. Never permanently delete. For replacement, check the old id before creating anything and check it again before moving it. Only move it after the new draft and its attachments are complete. If the move fails, keep the new draft and report what happened to the old one. Do not blindly retry a write with an unknown outcome.

For filing, reuse the existing Graph folder resolution, category merge, flag patch and folder move. Resolve the Inbox destination before writing and refuse drafts, Deleted Items copies and ambiguous matches. Keep the report of any category or flag changes that took effect before a failed move. Keep Central European flag dates when Graph returns UTC, even across daylight saving changes. Use the system's `W. Europe Standard Time` rules for UTC conversion on Windows instead of assuming Windows Python ships the IANA data used by the Mac's `Europe/Vienna` conversion.

## Risks / Trade-offs

- SCCH IT could block Thunderbird's borrowed client ID and disable agent SCCH mail on both hosts. Use Outlook on the web manually if that happens.
- The Korolev browser sign-in returned a Graph grant with extra scopes. Verify that the revised candidate accepts it and that a fresh session can reuse it. Check reply and forward conversation membership and the Drafts-only move in the SCCH mailbox before publishing.
- Graph search can lag recent mailbox changes and no longer finds text in the middle of a word on Korolev. Say so in the descriptions and README. Use a word prefix, exact address, folder or date to narrow a search. Use `read` with a known id to check an immediate change.

## Migration Plan

Reconcile the overlapping descriptions when the second change lands. Verify the one-time Korolev desktop sign-in and the candidate's SCCH actions before publishing. Upgrade both hosts through the plugin manager and trial the installed release in fresh Tern sessions. Reuse the Mac sign-in if valid. Search again to refresh old Korolev ids. Leave mail and existing Workbench task links in place.

If the release itself regresses, restore known-good plugin content as a newer version under the repository's release rules. If the tenant blocks the client, use Outlook on the web. Do not restore an alternate agent route inside this change.
