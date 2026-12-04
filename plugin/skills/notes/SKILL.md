---
name: notes
description: Read, search or change the Obsidian vault `notes`. Use for its item handoffs, notes, tasks and recorded decisions, not for repository status alone.
---

# Notes

The `notes` vault holds work and personal notes. `Conventions.md` in the vault defines folders, names, properties, tasks and editing. Read it before changing the vault, and follow it where it differs from this skill.

## Reach the vault

- While Obsidian runs, `vault://notes/<path>` reads and writes notes from any session, and `?op=` queries search, list tasks, backlinks, properties and unresolved links, and query bases.
- For Workbench models, use the [Workbench API declaration](https://github.com/glockyco/obsidian-workbench/blob/main/src/main.ts#L205). For example, run `obsidian vault=notes eval code="app.plugins.plugins['glockyco-workbench'].api.review().then(model => JSON.stringify(model))"` while Obsidian is running.
- Resolve the local root from the Obsidian vault registry by the vault name `notes`, preferring the open match, then the most recent. If unavailable, use `~/src/github.com/glockyco/notes` on Korolev or `~/notes` on the Mac.
- Use the `obsidian-cli` skill for CLI operations and put `vault=notes` first. Create from the template that `Conventions.md` names, for example `obsidian vault=notes create path="<path>" template="<template>"`. Use Obsidian to move and rename notes so it can update links. Do not move note files directly.
- Checkboxes in `Templates/` are template content. Leave them out of task lists.

## Write

Read `skill://notes` in the current session before using `edit` or `write` on this vault. Read it again after a session switch, branch, clear or compaction. The gate does not cover shell commands, Obsidian CLI calls or direct eval filesystem writes. Follow `Conventions.md` on those routes too.

- Write notes as `Conventions.md` says, and propose a change to it in Plannotator, making it only once approved, never as a side effect of other work.
- Describe plugin behavior in the plugin's own documentation.

## Back up the vault

The private notes repository is the backup. Back up after every change to the vault, before you report the change, without waiting for a request, because an unpushed edit has no backup. It is the only exception to task-owned staging and asking before a push.

On the Mac, run the fetch and push in a session that can read the login keychain, such as a [Tern session on the Mac](../tern/SKILL.md). If Git reports a credential failure, report it and stop. Do not reset the branch to work around it.

1. Verify the work tree and the private notes `origin`. Inspect work tree and index changes. Include finished changes, even those from another task, but exclude files changed by another session or Obsidian in the last 15 minutes. If you cannot tell whether a file is still in use, leave it out. An mtime is not proof of who edited it. Include your own finished changes without waiting.
2. Fetch `origin` and check the tracking branch. If upstream has new commits, rebase before staging. Use `git pull --rebase --autostash` only if every pending tracked change can safely be stashed and reapplied and the index contains no changes you need to preserve separately. If an active or uncertain file would be affected, or an existing conflict makes synchronization unsafe, leave the pending edits alone and report what blocked the backup. Do not reset or force-push. If upstream is already contained in the current branch, no rebase is needed.
3. Stage eligible paths explicitly and inspect the staged diff. Do not commit if the index still includes a protected change. Use `personal_commit` with the absolute vault repo path and leave the secret-scanning hook enabled. If gitleaks is unavailable or the hook refuses the commit, report the cause instead of bypassing it.
4. Push the backed-up branch to the private `origin` promptly without a separate request. Do not push tags or another remote. If the push is rejected, synchronize safely before retrying. If there are checks, follow the normal post-push rule.
