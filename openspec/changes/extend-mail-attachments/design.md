# Design

## Context

`server.py` dispatches five tools to three backends: `OutlookBackend` drives classic Outlook on Korolev through `outlook.ps1`, `ThunderbirdBackend` reads Thunderbird's offline mbox copy on the Mac and saves drafts over IMAP through `ImapDrafts`, and `FastmailBackend` reads private mail over JMAP with a read-only token. Each backend already lists attachment names in `read` and `thread`: Outlook from `$item.Attachments`, Thunderbird from `message_text`, Fastmail from JMAP's `attachments`.

## Goals / Non-Goals

**Goals:**

- One `save` tool with the same behavior on all three backends.
- Inline marks that never hide an attachment, so a wrong mark can't lose a file.

**Non-Goals:**

- Signatures in drafts. They are added on the way out: the new mail to Brian on 2026-12-02 was drafted by an agent without a signature, and its copy in Sent Items carries the full SCCH signature. Replies go out without one, which matches how replies are sent by hand.
- Reading attachment content inside the server. Agents read saved files with their own file tools.

## Decisions

- **An attachment is inline when the mail's HTML body references its content id with `cid:`.** Outlook gives the content id as the MAPI property `PR_ATTACH_CONTENT_ID` (`0x3712001F`) and the body as `HTMLBody`. MIME parts carry `Content-ID` next to the `text/html` part. JMAP gives `cid` per attachment, and the server fetches `htmlBody` values to check the reference. The other option, Outlook's hidden flag or a MIME part's `Content-Disposition: inline`, is set inconsistently by mail clients. A pasted screenshot is also referenced by `cid:` and so gets the mark. That is why the mark never hides anything: `read` lists every attachment, and `save` writes an inline one when it is named.
- **Attachment entries become `name (inline)` text in the output.** `format_mail` already prints a comma-separated list, so the mark stays readable without changing the output's shape.
- **`save` takes `id`, `folder` and optional `names`.** The folder must exist, because creating folders from a tool call could scatter files. The file name is reduced to its last path component and stripped of characters Windows forbids. A taken name gets ` (2)`, ` (3)` and so on before the extension. Outlook writes with `Attachment.SaveAsFile`. Thunderbird writes the decoded part payload. Fastmail downloads the blob from the session's `downloadUrl` template with the same token.
- **Thunderbird's copy may lack attachment content.** Thunderbird can store a mail's headers and text but leave out large attachments when its offline settings limit size. A part with an empty payload counts as missing, and `save` names it instead of writing an empty file. A forward of such a mail saves nothing and names the missing parts.
- **Forwards reuse the draft path.** `draft` takes `forward` as an alternative to `replyTo`, and giving both is refused. Outlook calls `$original.Forward()`, which keeps attachments and inline images, and sets the recipients. Over IMAP and JMAP, the server builds the forward itself: subject with `Fwd: ` unless it already starts with `Fw:`, `Fwd:` or `WG:`, the original's headers and text below the body, and every attachment that isn't inline. The quoted text is plain, so the images its HTML showed would only arrive as loose files. A forward carries no `In-Reply-To`, because it starts a new conversation.
- **Fastmail drafts use a second token.** The read-only token stays as it is for search and reading and for nix-config's `fastmail` command. The draft token, `~/.config/credentials/fastmail-draft-token` (config key `fastmailDraftTokenFile`), has Fastmail's Mail access with write and no Submission permission, so JMAP refuses any `EmailSubmission`. Replacing the read token with a write token was rejected, because every read would then run with write access.
- **Fastmail drafts go through JMAP.** The server uploads attachments to the session's `uploadUrl`, then creates the draft with `Email/set` in the mailbox whose role is `drafts`, with the keywords `$draft` and `$seen`. A reply carries `In-Reply-To` and `References`, which puts it in the original's thread. Replacing and discarding move a mail to the mailbox whose role is `trash`, and only when it is in `drafts` and has `$draft`, matching the SCCH rule. A forward of a Fastmail mail reuses the original attachments' blob ids, so nothing is downloaded and uploaded again.
- **The sender of a Fastmail draft is an address the person owns.** Without the Submission permission JMAP can't list identities, so the config names them: `fastmailAddresses`, the first being the default for new mail. A reply or forward is sent from the first of the original's `To`, `Cc` or `Delivered-To` addresses that is in that list or matches a `serviceAddresses` pattern, so a reply to mail sent to a Masked Email address keeps that address. Otherwise it uses the default.
- **`draft` takes `mailbox` for new mail.** `scch` is the default. `fastmail` saves a new mail in Fastmail. With `replyTo` or `forward`, the original decides, and a conflicting `mailbox` is refused.
- **Search filters run inside each backend.** Outlook skips folders whose `FolderPath` doesn't contain the folder text before restricting items. For attachments it restricts with `urn:schemas:httpmail:hasattachment = 1` and then checks each candidate for a non-inline attachment, because Exchange also sets that flag for inline images. Thunderbird filters folder names and walks the parts. Fastmail resolves the folder text to mailbox ids with the existing `folders()` map and adds an `inMailbox` condition per match, joined with `OR`. It asks JMAP for `hasAttachment` and then checks the inline marks, because Fastmail counts inline images too.

## Risks / Trade-offs

- [The non-inline check on Outlook opens each candidate's attachments, which is slow for broad searches] → The check runs only when the attachments flag is set and stops at the limit.
- [A saved attachment can carry content that tries to instruct the agent] → The tool description says that attachments are written by the sender and are data, like mail text.
- [Fastmail's `downloadUrl` changes] → It is read from the JMAP session each time the server starts, as `apiUrl` already is.
- [A write token leaks and allows deleting private mail] → It can't send mail, lives only in the encrypted credential store on two hosts, and revoking it in Fastmail ends its access. The server itself moves only drafts.
