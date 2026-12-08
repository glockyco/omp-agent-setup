# Design

## Context

The SCCH mailbox has two routes. On Korolev, `outlook.ps1` drives classic Outlook through COM and ids are EntryIDs. On the Mac, Thunderbird's copy answers reads, ids are `mid:<Message-ID>`, and drafts go over IMAP with the server's own sign-in, which uses Thunderbird's public Microsoft registration.

Workbench reads Outlook's categories and folders: a mail in the Inbox with no linked task shows as New, and a mail marked `Waiting` shows as a follow-up. Filing a mail or clearing a category is what removes such a row.

## Goals / Non-Goals

**Goals:**

- Move an SCCH mail into a folder under the Inbox and add or remove its categories, with the same arguments and refusals on both routes.

**Non-Goals:**

- Fastmail. Its draft token could move mail, but no workflow needs it yet.
- Flags, due dates and read state. Workbench's Waiting and Reminder rows can be cleared by category.
- Deleting mail or moving it outside the Inbox. Drafts stay with `draft` and `discard`.
- Creating folders. A wrong name should fail, not make a new folder.

## Decisions

### Microsoft Graph on the Mac

Exchange's IMAP shows no Outlook categories as keywords: a mail marked `Waiting` has only `\Seen`, and `PERMANENTFLAGS` is empty. Graph shows and changes `categories` and moves mail. The refresh token of the existing sign-in also yields a Graph token with `Mail.ReadWrite` for Thunderbird's registration, so no new sign-in or consent is needed. The sign-in's token exchange moves into one class that IMAP drafts and Graph share, with an access token per scope.

Graph finds the mail by `internetMessageId`. When several copies outside Drafts and Deleted Items have that id, `file` refuses and names their folders, because moving every copy would put duplicates into one folder.

The Graph route calls only message lookup, folder lookup, `PATCH` of `categories` and `move`. A test pins these paths, as it pins the IMAP commands, so no send endpoint can creep in.

### Classic Outlook on Korolev

`outlook.ps1` gets a `file` operation: it walks the Inbox's `Folders` by name, sets `Categories` with the culture's list separator, saves, and then calls `Move`, which returns the item with its new EntryID. The result carries that id.

### Categories first, then the move

Both routes change categories before they move the mail, because a move gives the mail a new id on both routes. A failed move then leaves the categories changed and the mail where it was, which the result says.

### Folders resolve by name, relative to the Inbox

The folder argument is split at `\` or `/`. A leading `Inbox` is dropped, so `Inbox\Projects\ANITA` and `Projects\ANITA` name the same folder, and `Inbox` alone names the Inbox. Each part matches a child folder's display name without regard to case. A missing part fails before anything changes, and the result names the part and the folder that lacks it.

## Risks / Trade-offs

- [The Graph token can also send mail] → The server calls only the four pinned endpoints, and the test fails on any other.
- [A category name contains the list separator] → `file` refuses names with `,` or `;`, because Outlook would split them into two categories.
- [Graph is unreachable while Thunderbird's copy answers] → `file` reports Graph as unreachable and names Outlook on the web, and reading still works.
