# Tasks

## 1. Gate

- [ ] 1.1 In `plugin/extensions/notes-vault-edit-gate.ts`, refuse a `workbench` tool call with action step, wait or log until the calling agent's context has completed a successful read of `skill://notes`, with the existing refusal and per-agent state.
- [ ] 1.2 In the gate's unit tests, verify that such a call is refused before the read and allowed after it, that link and item are allowed, and that a compaction or session switch requires a new read.

## 2. Check and release

- [ ] 2.1 In a fresh session on a synthetic vault, verify that a waiting follow-up before the skill read is refused and that the retry after the read writes the task.
- [ ] 2.2 Release the gate with the plugin's next version.
