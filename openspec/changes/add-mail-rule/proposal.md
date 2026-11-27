# Proposal

## Why

Agents don't know that they can read mail, because no rule or skill says so. Each session finds out how on its own or asks, and since 2026-10-29 prompts have had to remind agents about ten times. Agents also take a note or a waiting task as the current state of a conversation. On 2026-11-27 an agenda point asked about a reply that had already arrived a week earlier.

## What Changes

- Add an always-applied `mail` rule. It says how agents read mail on Windows and elsewhere, that filed mail, sent mail included, lives in subfolders of the Inbox, and that agents read the thread before they write what someone said or whether they answered.
- Check the rule in the release-tree validation, the plugin-load test and the release gate, and list it among the rules in the README.
- Release the change as a new minor version.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `personal-omp-plugin`: Ship the always-applied mail rule.

## Impact

Sessions and subagents on upgraded hosts carry the rule in their system prompt. The rule adds no tool or runtime dependency. Reading mail on Windows uses classic Outlook, which Korolev already runs. Hosts keep the previous behavior until they upgrade.
