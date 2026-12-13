# Spec Delta

## ADDED Requirements

### Requirement: Backup when Obsidian Sync is ahead of the clone

When the vault clone is behind its upstream and Obsidian Sync has already written upstream's versions, the notes skill SHALL direct agents to compare each changed or untracked file with upstream. Only when every one matches SHALL the agent stash all changes, fast-forward, restore only its own edits and drop the stash. Otherwise it SHALL report the differing files and stop the backup.

#### Scenario: Sync wrote upstream's files

- **WHEN** the clone is behind and every changed or untracked file except the agent's own edits matches upstream
- **THEN** the agent fast-forwards, restores its edits and commits only those

#### Scenario: A file differs from upstream

- **WHEN** a changed file matches neither upstream nor the agent's edit
- **THEN** the agent reports that file and leaves the backup undone instead of committing or discarding it
