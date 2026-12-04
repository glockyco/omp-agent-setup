## Why

Every release pull request waited for a separate merge approval, although one person works on the repository and the required checks already gate the merge. The extra approval cost a round trip per pull request without catching anything the checks miss.

## What Changes

- A pull request opened at the person's request merges once every required check passes against the current default branch. Its tag follows without another approval.
- Pushing a branch still needs an explicit request, as the personal policy says.

## Impact

- `AGENTS.md` release section
- `plugin-update-automation` spec, requirement "Deliberate runtime release"
