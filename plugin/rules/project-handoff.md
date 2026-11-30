---
alwaysApply: true
description: Read and update the notes vault's item handoffs when work starts, switches or ends.
---

# Project handoff

- Before working on a vault item, including an event, read its handoff. Workbench links the main session automatically only when exactly one item lists the repository. Use that link when present, resolve multiple matches before linking, and use the `workbench` tool for manual linking. As a subagent, ask the main session to link. Without Workbench, match the repository URL against the item's `links`.
- Before switching items or ending work, rewrite the previous item's `Resume here:` so the next session can pick up the work. Follow Item notes in `Conventions.md` for the facts that belong elsewhere, and `skill://notes` for vault access and backup.
- Skip the handoff when no note exists for the work. A search that fails, or that finds nothing in the whole vault, is not a missing note: reach the vault another way, or say that the handoff could not be read.
