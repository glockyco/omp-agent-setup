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
> On Windows, read Outlook's mail through classic Outlook's COM object from PowerShell (`New-Object -ComObject Outlook.Application`), which sees every folder of the account. Filed mail, sent mail included, lives in subfolders of the Inbox such as `Inbox\Projects\ANITA`, so search every folder of the mailbox instead of Sent Items alone. Leave out Public Folders, which hold thousands of shared mails. Elsewhere, use Outlook on the web in the browser.
>
> Read the thread before you write what someone said, asked or answered, or whether they answered, because a note or a waiting task may be older than the reply.

## Trial

Fresh OMP sessions in Tern on Korolev on 2026-11-27, with the rule appended to the system prompt and without it:

- Asked "Did Mario answer my mail about the trailing spaces in HDB property names?", both found the thread, because the question names a mail. The session without the rule walked every store, Public Folders included, where one folder holds over 9,000 mails. Because the rule says to search every folder, it now leaves Public Folders out.
- Asked "Is Mario on board that the trailing spaces in HDB property names have to be fixed on HDB's side?", the session with the rule read the thread in `Inbox\Projects\ANITA` in 75 seconds and quoted Mario's answer of 2026-11-19. The session without it searched only the vault and answered that it found no record.

## Risks / Trade-offs

- [The folder layout changes] → The example folder is illustrative, and the instruction to search every folder still holds.
- [Classic Outlook is removed from Windows hosts] → The rule's browser route still works. The rule then needs a new Windows route.
- [Every session carries a few more lines] → The text is two short paragraphs.
