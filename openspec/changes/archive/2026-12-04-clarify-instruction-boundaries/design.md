## Context

The instruction audit found a write trigger that applied to read-only audits and delegated slices. It also found that shared approval cards lived inside the visual comparison workflow. Session evidence showed that opening a review was mistaken for ending work and that wording reached the real artifact before review.

## Decisions

- Keep always-applied rules for authority and evidence. Put card syntax and delivery in one installed reference so a booking approval or factual clarification does not load a comparison. A factual question can be open-ended, while a decision can have a supported recommendation.
- Treat a private preview as separate from the real artifact, which can include an unpublished draft. This preserves a reviewable version without turning every draft or deterministic correction into a gate. Test changed actions privately before approval and ask again only when a correction materially changes the approved choice.
- Separate the review file from the decision record. The repository owns product decisions even without OpenSpec. The vault owns item decisions that do not belong in its repositories. A missing destination is not permission to create a new home or bypass the OpenSpec workflow.
- Keep the installed gate's existing policy checks and verify that the question card reference arrives in the installed cache. Code does not enforce approval ordering or handoff updates, so the accepted scenarios describe those prompt-level boundaries rather than pretending to test agent judgment deterministically.
