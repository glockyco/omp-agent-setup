# Operations without a separate skill

Reuse an OpenSpec root and store already resolved for this operation. Otherwise, or if the working directory, selected store or root inputs changed, follow `skill://openspec/references/root.md` before continuing. Keep the selected-root flags. Reuse the change list from that lookup for selection when it is still current.

For decisions, approvals or questions that need an answer before continuing, read only `skill://compare-options/references/question-card.md`. Preserve the scope of the question and any separate approval required here.

Do not execute project-configured lifecycle actions. Ignore `lifecycle` and `lifecycleError` in instruction results. They do not change CLI operation state or workflow authorization.

## Verify implementation

Use `openspec status --change "<name>" --json` and `openspec instructions apply --change "<name>" --json` to discover the schema, concrete artifact files and tasks. Read the relevant files and compare each task and spec scenario against the implementation and its checks. Report missing behavior or verification. Do not edit code, specs or task checkboxes.

## Archive one or several finished changes

Resolve the exact names before acting. Use the archive skill for each change when available. Otherwise use the same task gate and CLI operation below. Stop the batch at any blocker or required confirmation. Do not proceed to the next change until the current one is archived.

Use the current `openspec list --json` result for the selected root, or run it with the same selected-root flags if the task counts may have changed. Require exactly one entry in `changes` whose name exactly matches the selected change. Require nonnegative integer `completedTasks` and `totalTasks`, with completed no greater than total. If the lookup fails or its data is missing or invalid, report the problem and stop before any write.

Calculate the incomplete count as `totalTasks - completedTasks`. If it is positive, report that count and stop before syncing specs or archiving. Do not ask for an override. The CLI counts tasks across the schema's tracked files. Do not infer completion from artifact status or a missing `tasks.md`.

If the remaining tasks moved to another change or repository, record the transfer and its destination in `tasks.md` and turn the transferred tasks into plain bullets, then run the lookup again. Do not tick them, because ticking would claim work this change did not do, and archive validation and CI reject unchecked tasks in archived changes.

Once the count is zero, use `openspec status --change "<name>" --json` with the selected-root flags. List any artifacts that are neither done nor skipped and ask for confirmation before proceeding with incomplete artifacts.

When archive is authorized, run `openspec archive "<name>" --json` with the same selected-root flags. If it reports `archive_confirmation_required` for spec updates, confirm that the user authorized applying them, then rerun the task lookup and check. Only if the count is still zero, rerun with `--yes` for the confirmed spec updates. Never use or suggest `--yes` for an incomplete-task diagnostic. For any other failure, report the CLI diagnostic and stop. Let the CLI apply deltas and move the change. Do not merge specs or move it by hand. On success, report the schema from status and the archive path and spec updates from the CLI result.

## Guide a first run

Explain the propose, apply and archive sequence. Offer to start with a small change. Let the user authorize each step and use its focused workflow. Proposal stops after planning.

## If another focused workflow is unavailable

Report the unavailable workflow and offer read-only status and diagnostics. Do not scaffold or write planning artifacts without the planning workflow. Do not bypass its concrete output path and root checks or the revision workflow's schema discovery, reconciliation and approval. Do not implement or mark tasks without the apply workflow's blocked-state check and exact `sourcePath` and `line`. Do not sync without the sync workflow's schema-discovered deltas, rules lookup and strict validation. Do not install local project copies.
