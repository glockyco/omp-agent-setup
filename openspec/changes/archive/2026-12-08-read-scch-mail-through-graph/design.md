# Design

## Context

On Windows the `scch` backend drives classic Outlook. Elsewhere it reads Thunderbird's mbox files and `.msf` indexes for search, read, thread and save, writes drafts over IMAP and files mail through Microsoft Graph. Graph already answers with the server's own sign-in, which uses Thunderbird's public Microsoft registration and needs no admin approval, and the same refresh token yields the Graph and IMAP scopes.

What Graph does, observed on the SCCH mailbox:

- `$search` on `/me/messages` takes KQL. Several words in one quoted value must all match, in any order, and each matches words that start with it. `from:`, `to:`, `cc:` and `hasattachments:true` restrict by property, and `received:A..B` restricts by days. Results come newest first and page through `@odata.nextLink`.
- `$search` can't be combined with `$filter` or `$orderby`. A query without words or names uses `$filter` on `receivedDateTime` with `$orderby` instead.
- `/me/mailFolders/delta` lists every mail folder with its parent in one or two requests, so folder paths need no walk per folder.
- `$filter=conversationId eq '…'` lists a conversation across folders.
- `/me/messages/{id}/$value` returns the message's MIME source with all attachment content.
- `hasAttachments` is false for mail whose only attachments are inline images.
- Every message sampled since October, drafts included, has an `internetMessageId`.

## Goals / Non-Goals

**Goals:**

- The Mac reads the mailbox as it is now, through one route, with the ids, output and refusals it has today.
- Remove the Thunderbird code rather than keep it as a fallback.

**Non-Goals:**

- Changing the Korolev route.
- Offline reading on the Mac. Without the network the Mac has no SCCH route, as for drafts and filing today.
- Matching words in the middle of other words on the Mac. Graph's search doesn't offer it.

## Decisions

### One Graph backend for SCCH on the Mac

`GraphMail` becomes `GraphBackend`, the `scch` backend outside Windows. It keeps filing, adds search, read, thread and save, and holds the `ImapDrafts` it needs for `draft` and `discard`. Both share one `SignIn`. A fallback to Thunderbird's copy would keep two readers with different freshness and folder semantics alive for the rare offline case, so Thunderbird goes.

### Ids stay Message-IDs

The Mac keeps `scch:mid:<Message-ID>`, so drafts, `file`, Workbench task links and ids from earlier results keep working. A Message-ID resolves to its copies with `$filter=internetMessageId eq '<…>'`. `read`, `thread`, `save` and `draft` take a copy outside Deleted Items when one exists, else the copy in Deleted Items. Filing keeps its own stricter rule, which refuses drafts and several copies.

### MIME for content

`read`, `thread`, `save` and `draft` parse the MIME source with the helpers Thunderbird's copy used: `message_text` picks the plain part or converts HTML, lists attachments and marks inline ones by content id, and `save` writes the parts' bytes. Graph's JSON body would need a second conversion and a separate request per attachment. The cost is downloading attachments with the mail, which Thunderbird also held.

### Search

Words, `from`, `to` (as `to:` or `cc:`) and `attachments` go into one KQL expression. Each word that holds anything other than letters, digits and `.@'-` is quoted as an exact term, and `AND`, `OR` and `NOT` are lowercased, so search text can't change the query's logic. Dates go into `received:` one day wider on each side, because KQL compares whole days, and the exact bounds are applied to the results. Without words, names or attachments, the request uses `$filter` with exact bounds. A folder text selects the folders whose path contains it and searches each, otherwise the whole mailbox is searched. Mail in Sync Issues is left out on both routes. Results stop at the limit.

### Folders

One delta listing per call gives every folder's path below the mailbox root, such as `Inbox\Projects\ANITA`. Search, read and filing use it for paths, and filing resolves its target folder from it instead of walking child folders.

### Sign-in and reachability

Without a sign-in, a request fails with `SignInError` and names the sign-in command. A network failure is `Unreachable` and names Outlook on the web. `search` reports either for SCCH and still returns Fastmail.

## Risks / Trade-offs

- [Prefix-only matching on the Mac] → The `search` tool description says so. An agent that finds nothing can try a word's start.
- [Large attachments make `read` and `thread` slower] → They download what Thunderbird already stored. `search` downloads no content.
- [The Graph token could send mail] → The server still calls only lookups, `PATCH` and `move`, and the `NeverSends` test pins the write paths.
