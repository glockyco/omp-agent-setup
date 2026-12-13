# Proposal

## Why

A writing audit on 2026-12-13 read 3,225 messages about writing from sessions on both hosts between late August and 13 December. The same complaints recur in every project: vague statements without a named referent or comparison, padding, terms the reader doesn't know, sentences compressed until they're unclear, typical model phrasing such as signposts, ratings and selling words, and drafts in the wrong language or register. The concrete punctuation rule of 11 October ended the punctuation complaints, while the general "write for the reader" line of 1 November didn't reduce the others. The audit, its counts and the quotes behind each point are in `Documents/omp-agent-setup/2026-12-13 Writing audit.md` in the owner's OneDrive. The owner approved each change below in that review.

The same day, Korolev's notes clone was 51 commits behind while Obsidian Sync had already written the upstream versions, so Git showed about 70 changed or untracked files and the backup steps offered no safe route.

## What Changes

- The plain-prose rule gains four concrete points (name the thing, use the reader's name, short but whole sentences, say what something is), a sentence on the language and register of drafts to people, and a reread before showing a draft. This reverses the earlier decision to keep the rule short and carry no pattern list, because the general line didn't change the outcome and the concrete rule did.
- The paper skill gains four principles on results with numbers and comparisons, limits stated once, technique names from their own papers and word choice from the author's papers, and its flow check stops recommending transition phrases.
- The `user-text` skill has agents take player words from pages players wrote and the names the game shows.
- The notes skill's backup covers a clone that is behind while Obsidian Sync has already written upstream's versions.

## Capabilities

### Modified Capabilities

- `writing-rules`: the plain-prose rule carries the four points, the register sentence and the reread step, and the user-text skill takes words from player-written pages.
- `research-paper-writing`: sentence-level principles for results, limits, technique names and word choice.
- `notes-handoff`: backup when Obsidian Sync is ahead of the clone.

## Impact

`plugin/rules/plain-prose.md`, `plugin/skills/research-paper-writing/SKILL.md`, `plugin/skills/user-text/SKILL.md`, `plugin/skills/notes/SKILL.md`, the version declarations and the three specs. The always-loaded rule grows by about 120 words.
