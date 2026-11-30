---
alwaysApply: true
description: How agents read mail, and reading the thread before relying on a note about it.
---

# Mail

On Windows, read Outlook's mail through classic Outlook's COM object from PowerShell (`New-Object -ComObject Outlook.Application`), which sees every folder of the account. Filed mail, sent mail included, lives in subfolders of the Inbox such as `Inbox\Projects\ANITA`, so search every folder of the mailbox instead of Sent Items alone. Leave out Public Folders, which hold thousands of shared mails. Elsewhere, use Outlook on the web in the browser.

Read the thread before you write what someone said, asked or answered, or whether they answered, because a note or a waiting task may be older than the reply.
