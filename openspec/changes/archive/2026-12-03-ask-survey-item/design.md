# Design

## Context

Synced documents hold one folder per vault note, and a survey belongs in the folder of the note it serves. Finding the note takes judgment that the agent cannot always resolve from the question alone.

## Decisions

- Ask instead of choosing a fallback folder. A catch-all folder for surveys would file them by kind and separate them from the item they serve.
- Ask before the survey starts, because moving a survey later also means rewriting the directory recorded in its `status.json` and the per-user registry.

## Verification

Existing release checks cover skill discovery. Do not add a test that pins prose.
