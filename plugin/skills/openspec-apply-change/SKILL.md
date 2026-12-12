---
name: openspec-apply-change
description: Implement tasks in a named or active OpenSpec change. Use when the user asks to start or resume implementing it, or says "openspec apply", "opsx apply" or "openspec implement".
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

Implement tasks from an OpenSpec change.

Reuse an OpenSpec root and store already resolved for this operation. Otherwise, or if the working directory, selected store or root inputs changed, follow `skill://openspec/references/root.md` before continuing. Keep the selected-root flags. Reuse the change list from that lookup for selection when it is still current.

For decisions, approvals or questions that need an answer before continuing, read only `skill://compare-options/references/question-card.md`. Preserve the scope of the question and any separate approval required here.

Do not execute project-configured lifecycle actions. Ignore `lifecycle` and `lifecycleError` in instruction results. They do not change CLI operation state or workflow authorization.

**Input**: Optionally specify a change name (e.g., `openspec-apply-change add-auth`). If omitted, check if it can be inferred from conversation context. If vague or ambiguous you MUST prompt for available changes.

**Steps**

1. **Select the change**

   If a name is provided, use it. Otherwise:
   - Infer from conversation context if the user mentioned a change
   - Auto-select if only one active change exists
   - If ambiguous, use the current `openspec list --json` result to get available changes and ask the user to select one

   Always announce: "Using change: <name>" and how to override (e.g., `openspec-apply-change <other>`).

2. **Check status to understand the schema**
   ```bash
   openspec status --change "<name>" --json
   ```
   Parse the JSON to understand:
   - `schemaName`: The workflow being used (e.g., "spec-driven")
   - `planningHome`, `changeRoot`, and `actionContext`: planning scope and edit constraints
   - Which artifact contains the tasks (typically "tasks" for spec-driven, check status for others)

3. **Get apply instructions**

   ```bash
   openspec instructions apply --change "<name>" --json
   ```

   This returns:
   - `contextFiles`: artifact ID -> array of concrete file paths (varies by schema - could be proposal/specs/design/tasks or spec/tests/implementation/docs)
   - Progress (total, complete, remaining)
   - Task list with status, source path, and source line
   - Dynamic instruction based on current state
   - Optional `context`: current required project instruction input from the selected root
   - Optional `operationGuidance`: current advisory guidance for apply
   - `missingArtifacts` (when present): required artifact ids with no output

   **Handle states:**
   - If `state: "blocked"`, report the message, any `missingArtifacts` and the CLI's recovery instruction. Stop before implementing or changing task files. Keep the selected store on any follow-up command.
   - If `state: "all_done"`: report that all tracked tasks are complete and suggest review or verification before archiving.
   - Otherwise: proceed to implementation

   Treat `context` as a required prompt-level input. Read and consider it, and
   apply relevant project facts, conventions, and constraints while implementing.
   Treat `operationGuidance` as optional additive advice. Read and consider every
   entry, and follow entries that are applicable and compatible with the built-in
   workflow.

   Keep both fields separate from CLI-returned state, missing artifacts, tasks,
   progress, `contextFiles`, and the built-in `instruction`. They are not
   evidence of task completion, do not replace the built-in instruction, and do
   not permit bypassing a blocked state. If context conflicts with the built-in
   instruction, an explicit user choice, or a CLI-controlled value, report the
   conflict and preserve the controlling value. If guidance is inapplicable or
   conflicts with those controlling inputs, do not follow it and explain why.
   These are prompt-level behavior contracts, not enforceable checks.

4. **Read context files**

   Read every file path listed under `contextFiles` from the apply instructions output.
   The files depend on the schema being used:
   - **spec-driven**: proposal, specs, design, tasks
   - Other schemas: follow the contextFiles from CLI output

   Do not copy `context` or `operationGuidance` verbatim into implementation
   files or planning artifacts unless the user separately asks for that content.

5. **Show current progress**

   Display:
   - Schema being used
   - Progress: "N/M tasks complete"
   - Remaining tasks overview
   - Dynamic instruction from CLI

6. **Implement tasks (loop until done or blocked)**

   For each pending task:
   - Show which task is being worked on
   - Make the code changes required
   - Keep changes minimal and focused
   - Use the current snapshot of the task file at the returned `sourcePath`. Read it if it is not already in context. Change only the matching unchecked checkbox at `line` to `- [x]`. If the location or snapshot no longer matches, refresh the apply instructions and task location before editing.
   - Count the successful edit toward progress. Refresh the apply instructions before continuing if external edits or a state change may affect the next task. Stop implementation if the refreshed state is blocked.

   **Pause if:**
   - Task is unclear → ask for clarification
   - Implementation or live data shows that an artifact is wrong and correcting it would change the requested outcome or a choice the user made → show the evidence and the proposed change, and ask
   - A task needs work beyond what the spec and tasks describe, or you are tempted to drop, narrow, defer, or accept exceptions to specified behavior to make it fit → surface the added scope and ask; do not absorb it silently
   - Error or blocker encountered → report and wait for guidance
   - User interrupts

7. **On completion or pause, show status**

   Display:
   - Tasks completed this session
   - Overall progress: "N/M tasks complete"
   - If all done: report that tracked tasks are complete and suggest review or verification before archiving.
   - If paused: explain why and wait for guidance.

Report the change, schema and task count in plain sentences. If paused, explain the blocker and name the next decision or action.

**Guardrails**
- Keep going through tasks until done or blocked
- Always read context files before starting (from the apply instructions output)
- If task is ambiguous, pause and ask before implementing
- Artifacts record the current understanding of the system. When implementation or live data shows the proposal, design, specs or tasks wrong, update them in the same change together with the code, as you would a test, and name the evidence. Pause only when the correction changes the requested outcome or a choice the user made
- Keep code changes minimal and scoped to each task
- Update task checkbox immediately after completing each task
- Pause on errors, blockers, or unclear requirements - don't guess
- When a task needs work beyond what the spec describes, surface the added scope and pause - never silently narrow, defer, or simplify away specified behavior
- Only mark a task `- [x]` when its specified behavior is fully implemented, not when it is partially done or deferred
- Use contextFiles from CLI output, don't assume specific file names
- Use each task's sourcePath and line to update its exact checkbox
- Do not use context or operation guidance as proof that a task is complete
- Apply relevant project context; report conflicts with controlling workflow inputs
- Consider every guidance entry; explain any inapplicable or conflicting advice
- Do not copy runtime context or operation guidance into implementation files or planning artifacts
- Preserve CLI-controlled blocked/ready/all-done behavior and completion criteria

**Fluid Workflow Integration**

This skill supports the "actions on a change" model:

- **Can be invoked anytime**: Before all artifacts are done (if tasks exist), after partial implementation, interleaved with other actions
- **Allows artifact updates**: Update artifacts with the code when implementation shows them wrong - not phase-locked, work fluidly
