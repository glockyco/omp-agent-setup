# Proposal

## Why

`personal_commit` rejected an empty body in every repository, and the commit policy kept the causal body even where a foreign project's history has none. In an Overleaf paper shared with co-authors, whose commits are subject-only, agents filled the body with text that described people in the third person: "Johann works on the resubmission as SCCH staff, so he carries the University of Klagenfurt and SCCH affiliations". Earlier sessions drew the same complaint for "contributors" (ANITA, 2026-09-18) and "engineers" (AQUA, 2026-11-25).

## What Changes

- `personal_commit` still requires a body in repositories without `origin` or with a `glockyco` GitHub `origin`. Elsewhere the body is optional, and an omitted or blank body gives a subject-only message.
- The commit policy follows a foreign project's history for bodies and language too. It names the patterns to leave out of a body: restating the diff, describing people by role or background, and justifying a change by who made it.
- Release the change as 0.30.0.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `structured-commit`: body requirement by origin, body guidance and foreign repository bodies.

## Impact

Agents on upgraded hosts match a foreign repository's message style. Commits in personal repositories keep their required bodies.
