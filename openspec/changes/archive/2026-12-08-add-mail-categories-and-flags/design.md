# Design

## Context

Classic Outlook supplies mail and its metadata directly. Thunderbird's local SCCH copy supplies the body and attachments on the Mac, but Exchange IMAP does not supply Outlook categories or due dates. The existing filing route already uses Microsoft Graph with the sign-in shared by IMAP drafts.

## Goals / Non-Goals

- Use the same flag wording when reading and filing on either host.
- Keep search, threads and attachment saving independent of Graph.
- Do not change Fastmail behavior, read status or the flag completion state directly.

## Decisions

- Reuse the Graph lookup by internet message id outside Deleted Items for `read` and `file`. An absent or ambiguous match leaves metadata unknown on `read`. The local mail is still available.
- Use the Internet message ID from the local message on either host for the Workbench task link. The link still works when Graph is unavailable and does not change when a folder move changes the Outlook EntryID.
- Match Workbench when reading classic Outlook's flag status and task due date. Use Outlook's task flag methods to apply custom dates and clear flags.
- Pass Outlook requests over standard input. Adding flag support makes the script large enough that passing it and the request on the Windows command line would break drafts with ordinary bodies.
- Graph requires a start time with a due time. Use midnight in `W. Europe Standard Time` on the same day for both. When Graph returns the flag in UTC, convert it back to Central Europe before taking the date. Patch categories and flag together when both change.
- Resolve the destination before altering either field and save both before moving, since moves can change the native id.

## Risks / Trade-offs

- A request for metadata adds a network call to a single-mail read on the Mac. It does not add one to search, thread or save.
- The Graph token can send mail. The existing test pins the write paths, and setting or clearing the flag uses the existing message PATCH.
