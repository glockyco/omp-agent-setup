## Context

The adapter transforms the pinned CLI's templates for OMP. Routing must distinguish unavailable workflow skills from normal requests that can use the installed workflow set or read-only CLI commands.

## Decisions

- Write one shared root reference beside the router. Resolve only when an operation needs project state, and reuse the result when working directory and selection are unchanged. Keep current context resolution in proposal and a current completion snapshot in archive because they decide whether and where to write.
- Offer scaffold-only and incremental planning through the proposal workflow rather than maintaining a second writer in the router. The router's reference handles read-only verification and onboarding, and shares the archive task gate for bulk requests. If a focused workflow is absent, do not improvise artifact or implementation writes from CLI fields alone.
- Preserve the user's explicit sync subset because it scopes main-spec writes. Do not retain inline archive guidance. Keep strict sync validation and distinguish it from a reread to confirm edits.
- Treat a successful direct write as evidence of that write. Refresh CLI status when it controls dependency, location or safety decisions. Verify a delegated output only when the delegate does not establish that it wrote the requested path.

## Risks and Trade-offs

- A restricted profile may need the focused workflow restored before applying, revising or syncing. Stopping is safer than accepting a write path that ignores schema rules or consent.
- The generator matches upstream structure so template drift fails instead of silently bypassing safeguards. Regenerate and validate policy when the pinned CLI changes.
