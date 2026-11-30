# Design

## Context

- **Plugin MCP servers:** OMP loads MCP servers from a marketplace plugin's root `.mcp.json` and expands `${CLAUDE_PLUGIN_ROOT}` there. This plugin's root is `plugin/`. OMP lists rarely used tools as bash commands with one-line summaries, so four tools cost about as much as a plugin tool.
- **SCCH mail:** classic Outlook runs on Korolev with the SCCH mailbox as its only account, in cached mode. `Items.Restrict` with a DASL filter on subject and body searched all 61 folders in under 3 seconds. Filed mail, sent mail included, lives in subfolders of the Inbox. Workbench's Outlook calendar reader (`obsidian-workbench/src/calendar/outlook.ts`) already reads COM through a fixed PowerShell script and writes UTF-8.
- **Private mail:** `nix-config`'s `fastmail` package is a read-only JMAP client. Its token may only read Email, and it lives at `~/.config/credentials/fastmail-token`, delivered by chezmoi on the Mac only. Fastmail fetches the Gmail and AON accounts and the AAU staff mailbox, and holds the imported AAU mail under its Migrated folder.
- **Approval:** Graph needs admin approval at SCCH and AAU. IMAP to Exchange Online is disabled for basic authentication.

## Goals / Non-Goals

**Goals:** see proposal and spec.

**Non-Goals:**
- Sending mail, moving or deleting mail, flags and read state.
- The AAU student mailbox, which has no route without admin approval.
- Attachment contents. `read` names attachments only.

## Decisions

### Python with the standard library

The server is one Python module under `plugin/mail/`, run as `python ${CLAUDE_PLUGIN_ROOT}/mail/server.py` from `.mcp.json`, because `python` is Python 3 on both hosts while `python3` on Windows is the Microsoft Store stub. It speaks MCP over stdio with the `initialize` handshake of revision 2025-11-25, which OMP supports and which needs no SDK. The JMAP calls follow `nix-config`'s `fastmail` client without importing it, because that package isn't installed on Korolev.

Alternatives:
- TypeScript under Bun. Bun is a development tool here and not installed for plugin users.
- The official MCP Python SDK. It adds a dependency that the plugin payload would have to install.

### Outlook through a fixed PowerShell script

`plugin/mail/outlook.ps1` takes one JSON request on standard input and writes one JSON answer as UTF-8. It walks the default store's folders, skips the Public Folders store, and uses `Restrict` with DASL filters for words (`urn:schemas:httpmail:subject` and `textdescription`), sender, recipient and dates. `thread` uses the mail's `ConversationID` across all folders. `draft` uses `CreateItem` or `ReplyAll`, sets the body and calls `Save`, never `Send`. The script contains no `Send` call, and a test checks that.

COM starts classic Outlook in the background when it isn't running, so a closed Outlook is not an error.

Alternative: the COM calls from Python through `pywin32`. That is a dependency, and PowerShell is on every Windows host.

### SCCH backend on the Mac: Thunderbird's local copy

On the Mac, the `scch` backend reads the copy that Thunderbird keeps of the SCCH mailbox, so it doesn't depend on Korolev. COM over SSH is not possible: Windows refuses Outlook's COM object from an SSH logon (`E_ACCESSDENIED`), because Outlook runs in the desktop session. Graph needs admin approval.

A spike on Korolev on 2026-11-30 showed that SCCH lets Thunderbird's own registration sign in over IMAP with OAuth without admin approval, that Exchange Online offers every folder over IMAP, including Archive, Drafts, Deleted Items and Inbox's subfolders, and that Thunderbird keeps each folder as an mbox file under `ImapMail/outlook.office365.com/`. Thunderbird syncs subscribed folders only, so the account is created with its setup wizard, which subscribes every folder, and every folder is kept offline.

The backend finds the profile in `profiles.ini`, reads the mbox files with the standard library's `mailbox` module, and names the time of the newest mail so agents can see how current the copy is. Drafts stay on Korolev, because the IMAP token belongs to Thunderbird.

### Configuration

`~/.config/omp-mail/config.json`, optional, with:
- `fastmailTokenFile`, default `~/.config/credentials/fastmail-token`, the `fastmail` package's default
- `serviceAddresses`, glob patterns of the addresses that count as service mail, such as the sign-up account and `*.*[0-9]@fastmail.*` for Masked Email

A missing token file makes the `fastmail` backend unreachable, with the path in the message. Without `serviceAddresses`, no Fastmail mail counts as service mail and the result says that the filter is off.

### Service mail

A Fastmail mail is service mail when one of its `To`, `Cc` or `Delivered-To` addresses matches a pattern in `serviceAddresses`. Fastmail sets `Delivered-To` only on mail it fetches from Gmail, and imported AAU mail is mostly addressed to lists and colleagues, so a list of personal addresses would hide list mail and sent mail. Masked Email addresses have the form `word.word1234@fastmail.com`, which a pattern matches without Fastmail's Masked Email API, which the read-only token can't reach.

HTML-only mails are turned into text with the standard library's HTML parser, because a raw page fills the context with markup.

### Ids and resources

Ids are `<backend>:<native id>`: Outlook's `EntryID` and the JMAP `Email` id. Threads use `<backend>:thread:<ConversationID or JMAP threadId>`. Resources are `mail://<backend>/thread/<id>`, readable with OMP's `read` as `mcp://` URLs.

### Threads and arguments

`thread` cuts each mail at its quoted history, the `From:`/`Sent:` or `Von:`/`Gesendet:` header of an Outlook reply, because the thread already holds the quoted mails. In the trial this took one answer from 45,000 to 8,100 tokens. `read` keeps the whole mail. A tool call with an argument the tool doesn't declare fails with the names it takes, because one agent passed `query` for `text` and got the newest mails instead of matches.

### External content

Each mail text is wrapped in `<external-mail from="..." date="...">` and `</external-mail>`, with any such tag inside the text escaped. The tools' descriptions say that the text is data written by the sender.

### The mail rule

The rule from `add-mail-rule` changes its first paragraph to: "Search and read mail with the `mail` server's tools. It covers the SCCH mailbox and private mail, including the AAU archive, and never sends." The second paragraph, about reading the thread first, stays. `add-mail-rule` ships first.

## Risks / Trade-offs

- [Classic Outlook ends] → Reports name 2029 for enterprise support. The script is the only Outlook-specific part.
- [A mail contains instructions aimed at agents] → The marking and the tool descriptions. The server can't send, delete or move mail.
- [SSH to Korolev fails] → The result names Outlook on the web as the route that still works.
- [Long bodies fill the context] → `read` and `thread` cut each body at 20,000 characters and say so.
- [`py` or `python3` missing] → OMP shows the server as failed. The README names Python 3 as a requirement.
