# Design

## Context

Rules in `plugin/rules/` reach the system prompt of every session and subagent. Skills load only when their description matches the request. The mail gap showed up in booking, paper, errand and vault work alike, and the agent didn't know mail was an option, so nothing would have triggered a skill.

On Korolev, classic Outlook's COM object from PowerShell read every folder of the account in seconds without a sign-in. Sent Items held a single mail, because sent mail is filed with its thread in subfolders of the Inbox. Outlook on the web in the Tern browser pane hid its search box at the pane's width.

## Goals / Non-Goals

**Goals:** agents know that mail can be read and how, find filed mail, and check a thread before they rely on a note about it.

**Non-Goals:** sending mail, writing drafts, and a mail tool.

## Decisions

- **An always-applied rule instead of a section in the `notes` skill.** The skill loads only for vault work and would miss the other cases.
- **No `mail` tool.** Reading mail through COM takes a few lines of PowerShell, which agents write without help. A tool would add code to maintain. A follow-up in the `omp-agent-setup` vault note looks at this again on 2026-12-11, with the sessions since the release as evidence.
- **Rule text:**

> # Mail
>
> On Windows, read Outlook's mail through classic Outlook's COM object from PowerShell (`New-Object -ComObject Outlook.Application`), which sees every folder of the account. Filed mail, sent mail included, lives in subfolders of the Inbox such as `Inbox\Projects\ANITA`, so search every folder instead of Sent Items alone. Elsewhere, use Outlook on the web in the browser.
>
> Read the thread before you write what someone said, asked or answered, or whether they answered, because a note or a waiting task may be older than the reply.

## Risks / Trade-offs

- [The folder layout changes] → The example folder is illustrative, and the instruction to search every folder still holds.
- [Classic Outlook is removed from Windows hosts] → The rule's browser route still works. The rule then needs a new Windows route.
- [Every session carries a few more lines] → The text is two short paragraphs.
