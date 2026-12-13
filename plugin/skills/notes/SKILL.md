---
name: notes
description: Read, search or change the Obsidian vault `notes`, including through Workbench's `step`, `wait` and `log`. Use for its item handoffs, notes, tasks and recorded decisions, not for repository status alone.
---

# Notes

Read the vault's `Conventions.md` before changing notes. For this vault, its conventions and this skill's access, edit and backup rules take precedence over the generic Obsidian skills. Use those skills for command syntax and file formats.

## Reach the vault

- Use `vault://notes/<path>` for direct note access. For `?op=` queries, use the operation reference for the running OMP version when available. If a query fails or is unsupported, use the Obsidian CLI rather than treating the failure as an empty result.
- For Workbench models and commands, see [Workbench's agent guide](https://github.com/glockyco/obsidian-workbench/blob/main/README.md#agents). It says which calls only read. Reading the model leaves notes unchanged, while a collection on the desktop configured to move finished tasks can move closed tasks, so read-only work uses the model.
- Resolve the local root from the Obsidian vault registry by the vault name `notes`, preferring the open match, then the most recent. If unavailable, use `~/src/github.com/glockyco/notes` on Korolev or `~/notes` on the Mac.
- Use the `obsidian-cli` skill for CLI operations and put `vault=notes` first to target this vault.

## Write

Complete a `read` of `skill://notes` and of `Conventions.md` before your first change to this vault, whether through `edit` or `write` or through a Workbench `step`, `wait` or `log`, which write to notes too. Do not send the read and the change together. Read it again after a session switch, branch, clear or compaction. The structured gate sees only `edit` and `write`, so Workbench writes depend on you following this skill. Do not use the shell, CLI or direct filesystem access to bypass the gate.

- Propose changes to `Conventions.md` in Plannotator and make them only after approval, never as a side effect of other work.
- Describe plugin behavior in the plugin's own documentation.

## Back up the vault

The private notes repository is the backup. Back up after every change to the vault, before you report the change, without waiting for a request, because an unpushed edit has no backup. It is the only exception to task-owned staging and asking before a push.

On the Mac, run the fetch and push in a session that can read the login keychain, such as a [Tern session on the Mac](../tern/SKILL.md). If Git reports a credential failure, report it and stop. Do not reset the branch to work around it.

1. Verify the work tree and the private notes `origin`. Inspect work tree and index changes. Include finished changes, even those from another task, but exclude files changed by another session or Obsidian in the last 15 minutes. If you cannot tell whether a file is still in use, leave it out. An mtime is not proof of who edited it. Include your own finished changes without waiting.
2. Fetch `origin` and check the tracking branch. If upstream has new commits, rebase before staging. Use `git pull --rebase --autostash` only if every pending tracked change can safely be stashed and reapplied and the index contains no changes you need to preserve separately. If an active or uncertain file would be affected, or an existing conflict makes synchronization unsafe, leave the pending edits alone and report what blocked the backup. Do not reset or force-push. If upstream is already contained in the current branch, no rebase is needed.

   When the clone is behind and Obsidian Sync has already written upstream's versions, Git shows them as local changes or untracked files. Compare each with upstream, such as `git hash-object <path>` against `git rev-parse origin/main:<path>`. When every one matches, stash all changes with `git stash push -u`, fast-forward, restore only your own edits from the stash and drop it. Otherwise report the files that differ and stop.
3. Stage eligible paths explicitly and inspect the staged diff. Do not commit if the index still includes a protected change. Use `personal_commit` with the absolute vault repo path and leave the secret-scanning hook enabled. If gitleaks is unavailable or the hook refuses the commit, report the cause instead of bypassing it.
4. Push the backed-up branch to the private `origin` promptly without a separate request. Do not push tags or another remote. If the push is rejected, synchronize safely before retrying. If there are checks, follow the normal post-push rule.
