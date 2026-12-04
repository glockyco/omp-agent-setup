---
alwaysApply: true
description: Read vault item handoffs before work and update them after the item changes.
---

# Project handoff

- Before working on a vault item, including an event, read its handoff. Workbench links the main session automatically only when exactly one item lists the repository. Use that link when present, resolve multiple matches before linking, and use the `workbench` tool for manual linking. As a subagent, ask the main session to link. Without Workbench, match the repository URL against the item's `links`.
- Before switching items or finishing changed work, the main session updates `Resume here:` only if the handoff changed and the task allows a vault edit. Pausing for review is not finishing work. After read-only work, report next steps without editing the note. Subagents report to the main session instead of editing the handoff.
- Follow Item notes in `Conventions.md` for what the handoff holds and where to put facts it leaves out. Use `skill://notes` for vault access and backup.
- Skip the handoff when no note exists for the work. A search that fails, or that finds nothing in the whole vault, is not a missing note: reach the vault another way, or say that the handoff could not be read.
