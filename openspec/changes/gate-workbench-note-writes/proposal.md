# Proposal

## Why

The notes gate blocks a structured `edit` or `write` in the `notes` vault until the agent has read `skill://notes`, but it lets every other tool through. Workbench's `workbench` tool writes the vault's notes through its step, wait and log actions, so an agent can change a note without the skill's conventions and backup. In the synthetic vault trials of the instruction revision, two of the first three runs added a waiting follow-up through `workbench` before reading the skill, and neither of them backed the change up. Workbench 0.30.3 now names these actions as vault writes in its tool description, which an agent can still pass over.

## What Changes

- The gate treats a `workbench` call with action step, wait or log as a change to the `notes` vault and refuses it, with the same message, until the agent's context has completed a successful read of `skill://notes`.
- Link and item stay allowed, because they read the vault and record the session's link.
- Commands the person types, such as `/workbench:wait`, and Workbench's own collection and finished-task mover in Obsidian stay outside the gate. The mover keeps its own protection for notes that are open for editing or changed in the last ten minutes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `notes-vault-edit-gate`: Workbench's note-writing tool actions need the notes skill like structured edits do.

## Impact

Only the gate extension and its tests change. Workbench itself and its tool's parameters stay as they are.
