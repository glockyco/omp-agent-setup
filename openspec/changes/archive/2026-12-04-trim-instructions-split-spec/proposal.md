## Why

Every repository session loads instructions that repeat declarations, test internals and completed migration work. The accepted plugin spec also mixes unrelated contracts and gives several rules more than one owner, so a change can update one copy and leave another stale.

## What Changes

- Keep setup, checks and hard repository constraints in `AGENTS.md`. Keep installation, use and upgrades in `README.md`, with one linked home for the generated OpenSpec consumer recipe.
- Keep the legacy Nix check for the two remaining consumers. Put the retirement conditions in the fleet validation spec rather than in session instructions.
- Move requirements out of the plugin delivery spec into capabilities that own their behavior. Consolidate duplicate contracts, preserve their distinct conditions and scenarios, and leave existing archives unchanged.
- Make owning repository documentation, not the README specifically, the destination for plugin behavior documented while working on vault conventions.

## Capabilities

### New Capabilities

- `comparison-review`: Visible choice approval, review cards and persona trials.
- `notes-handoff`: Notes vault skills, conventions, handoff and private backup procedure.
- `openspec-workflow`: Installed OpenSpec skills, routing and guarded authoring operations.
- `personal-finances`: Finance workflow and private workspace selection.
- `personal-policy`: Shared standards for concise personal policy, durable work, evidence and todo continuity.
- `repository/installed-release-verification`: Isolation, capability observation and process ownership in the installed-release gate.
- `repository/native-development`: Native Git hooks and local and hosted test boundaries.
- `tern-sessions`: Fresh session checks and cross-host Tern use.
- `writing-rules`: Plain prose and repository documentation.

### Modified Capabilities

- `personal-omp-plugin`: Keep the delivery and packaging contract and remove requirements owned elsewhere.
- `fleet-openspec-validation`: Own native adapter freshness, artifact validation, pin parity and retention of the legacy Nix boundary.
- `structured-commit`: Own checkpoints, the always-applied staging and push guards and post-push checks.
- `vault-access`: Own scoped vault runtime state and its installed-release verification.
- `mail-access`: Own the mail rule that instructs agents to search every folder and read threads before reporting their contents.

## Impact

Repository guidance and OpenSpec artifacts only. The runtime payload, versions, CI implementation and consumer repositories stay unchanged.
