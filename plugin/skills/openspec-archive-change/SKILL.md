---
name: openspec-archive-change
description: Archive a completed OpenSpec change in the experimental workflow. Use when the user wants to finalize and archive a change after implementation is complete. Also use when the user says "openspec archive" or "opsx archive".
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

Archive a completed change in the experimental workflow.

Reuse an OpenSpec root and store already resolved for this operation. Otherwise, or if the working directory, selected store or root inputs changed, follow `skill://openspec/references/root.md` before continuing. Keep the selected-root flags. Reuse the change list from that lookup for selection when it is still current.

For decisions, approvals or questions that need an answer before continuing, read only `skill://compare-options/references/question-card.md`. Preserve the scope of the question and any separate approval required here.

Do not execute project-configured lifecycle actions. Ignore `lifecycle` and `lifecycleError` in instruction results. They do not change CLI operation state or workflow authorization.

`<capability-path>` is the spec directory relative to `specs/` (for example, `user-auth` or `identity/user-auth`). Preserve the full path from each delta spec when resolving its main spec.

**Input**: Optionally specify a change name. If omitted, check if it can be inferred from conversation context. If vague or ambiguous you MUST prompt for available changes.

**Steps**

1. **Select the change**

   If a name is provided, use it. Otherwise:
   - Infer from conversation context if the user mentioned a change
   - Auto-select if only one active change exists
   - If ambiguous, use the current `openspec list --json` result to get available changes and ask the user to select one

   When prompting, show only active changes (not already archived).
   Include the schema used for each change if available.

   Always announce: "Using change: <name>" and how to override (e.g., `openspec-archive-change <other>`).

   **Load current archive inputs before the existing archive checks:**

   After resolving the selected change and planning root, run this once for the archive:
   ```bash
   openspec instructions archive --change "<name>" --json
   ```
   Keep the same selected-root flags on this command. This lookup is advisory and
   optional: a failed lookup must never block archiving.
   If it exits non-zero or returns invalid JSON — for example on an older CLI that
   does not support this command yet — continue the archive workflow with no
   context and no operation guidance.
   Do not report an error and do not stop.

   A successful response may omit every optional field. Treat `context` as a
   required prompt-level input: read and consider it, and apply relevant project
   facts, conventions, and constraints. Treat `operationGuidance` as optional
   additive advice: read and consider every entry, and follow entries that are
   applicable and compatible with the built-in archive workflow.

   Keep both fields separate from built-in steps, explicit user choices, resolved
   paths, CLI checks, and command contracts. If context conflicts with one of those
   controlling inputs, report the conflict and preserve the controlling value. If
   guidance is inapplicable or conflicts with a controlling input, do not follow it
   and explain why. Do not infer replacement paths, skipped prompts, or flags from
   either field, and do not copy their text verbatim into specs, change artifacts,
   or archive summaries unless the user separately asks for it. These are
   prompt-level behavior contracts, not enforceable checks.

2. **Check completion and archive**

   Use the current `openspec list --json` result for the selected root, or run it with the same selected-root flags if the task counts may have changed. Require exactly one entry in `changes` whose name exactly matches the selected change. Require nonnegative integer `completedTasks` and `totalTasks`, with completed no greater than total. If the lookup fails or its data is missing or invalid, report the problem and stop before any write.

   Calculate the incomplete count as `totalTasks - completedTasks`. If it is positive, report that count and stop before syncing specs or archiving. Do not ask for an override. The CLI counts tasks across the schema's tracked files. Do not infer completion from artifact status or a missing `tasks.md`.

   If the remaining tasks moved to another change or repository, record the transfer and its destination in `tasks.md` and turn the transferred tasks into plain bullets, then run the lookup again. Do not tick them, because ticking would claim work this change did not do, and archive validation and CI reject unchecked tasks in archived changes.

   Once the count is zero, use `openspec status --change "<name>" --json` with the selected-root flags. List any artifacts that are neither done nor skipped and ask for confirmation before proceeding with incomplete artifacts.

   When archive is authorized, run `openspec archive "<name>" --json` with the same selected-root flags. If it reports `archive_confirmation_required` for spec updates, confirm that the user authorized applying them, then rerun the task lookup and check. Only if the count is still zero, rerun with `--yes` for the confirmed spec updates. Never use or suggest `--yes` for an incomplete-task diagnostic. For any other failure, report the CLI diagnostic and stop. Let the CLI apply deltas and move the change. Do not merge specs or move it by hand. On success, report the schema from status and the archive path and spec updates from the CLI result.

Keep the selected planning root throughout. Do not archive after a failed sync.
