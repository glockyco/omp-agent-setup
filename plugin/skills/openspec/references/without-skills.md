# Doing a step without its skill

Use this when the skill for a step is not installed. Each section is the CLI path for one skill. Run the commands from the project root and read their `--json` output. Use the same `--store <id>` flag on each command when a registered store was selected. Do not initialize a project or install project copies of skills.

## openspec-explore

Exploring is a conversation, not a command. Read `openspec list --json`, the specs that matter, and the code, then think the problem through with the user. Write no code and no change files until they decide what to build.

## openspec-propose, openspec-new-change, openspec-continue-change, openspec-ff-change

1. Start the change: `openspec new change "<name>"`, using a short kebab-case name.
2. Run `openspec status --change "<name>" --json` to see which artifacts are ready.
3. For each artifact you write, run `openspec instructions <artifact-id> --change "<name>" --json` and follow its `instruction` and `template`. Write the file at its `outputPath`.
4. Repeat steps 2 and 3. Stop after one artifact for a step-by-step change; keep going until planning is complete when the user wants the whole plan.

## openspec-update-change

Read the change's files, revise the ones the user asked about, then run `openspec validate "<name>"` and fix what it reports. Change planning files only, never code.

## openspec-apply-change

Run `openspec instructions apply --change "<name>" --json`, read the files it lists under `contextFiles`, then do the unchecked tasks in order. Tick each task in `tasks.md` (`- [ ]` to `- [x]`) as soon as it is done.

## openspec-verify-change

Read the change's tasks and specs, then check the code against each: every task done, every requirement and scenario implemented. Report what is missing. Change no files.

## openspec-sync-specs

No CLI sync command keeps a change open. If the sync skill is unavailable, merge each delta under `openspec/changes/<name>/specs/` into the matching main spec under `openspec/specs/`, using the selected root. Run `openspec validate --specs --strict` with the same selected-root flags. Report a validation failure as a failed sync and stop. Do not archive as part of sync.

## openspec-archive-change, openspec-bulk-archive-change

For multiple changes, check and archive one at a time.

Run `openspec list --json` with the same selected-root flags. Require exactly one entry in `changes` whose name exactly matches the selected change. Require nonnegative integer `completedTasks` and `totalTasks`, with completed no greater than total. If the lookup fails or its data is missing or invalid, report the problem and stop before any write.

Calculate the incomplete count as `totalTasks - completedTasks`. If it is positive, report that count and stop before syncing specs or archiving. Do not ask for an override. The CLI counts tasks across the schema's tracked files. Do not infer completion from artifact status or a missing `tasks.md`.

Once the count is zero, use `openspec status --change "<name>" --json` with the selected-root flags. List any artifacts that are neither done nor skipped and ask for confirmation before proceeding with incomplete artifacts.

When archive is authorized, run `openspec archive "<name>" --json` with the same selected-root flags. If it reports `archive_confirmation_required` for spec updates, confirm that the user authorized applying them, then repeat the task check. Only if the count is still zero, rerun with `--yes` for the confirmed spec updates. Never use or suggest `--yes` for an incomplete-task diagnostic. For any other failure, report the CLI diagnostic and stop. Let the CLI apply deltas and move the change. Do not merge specs or move it by hand. On success, report the schema from status and the archive path and spec updates from the CLI result.

## openspec-onboard

Walk the user through one small change in their own project: explore it, propose it, apply it, archive it, using the sections above.
