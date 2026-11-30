# Proposal

## Why

The pinned OpenSpec release misses strict checks that catch malformed scenarios and overlong edits before archive. Its workflows also advertise commands that duplicate skills and allow actions that conflict with how this plugin manages consumer repositories and archives.

## What Changes

- Move the canonical OpenSpec dependency to 2.2.0 and refresh the Nix package, reusable workflow pin and offline hook examples from that selection.
- Breaking change: remove the six `/personal:opsx-*` commands and their payload directory without replacement commands or aliases. Use `/skill:openspec-<name>` for workflows and `/skill:openspec` for the router.
- Generate the OpenSpec skills and their reference files from the pinned package. Apply the same fixes to both: point to the installed skill names, never offer project initialization, stop archive on unfinished tasks and use the archive CLI, and require strict validation for sync.
- Validate this repository's accepted specs, active changes and archived changes under 2.2.0. Fix artifacts rejected under the newer validator without changing unrelated contracts.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `fleet-openspec-validation`: coordinate the CLI selection, npm runtime compatibility, version mirrors and strict validation on the new release.
- `personal-omp-plugin`: deliver and verify a skills-only OpenSpec workflow with a router and repository-specific instruction fixes.

## Impact

The generator, native and Nix freshness checks, release checks and OpenSpec usage instructions change. The shared CI workflow input and retained `lib.openspecCheck` interface stay unchanged. The release includes the regenerated plugin and the shared workflow.

Downstream follow-ups are not part of this change:

- `nix-config`: move the host-owned OpenSpec CLI to 2.2.0 on both hosts.
- `obsidian-workbench`: adopt the reviewed shared workflow release, remove its `@fission-ai/openspec` development dependency and `specs` script, and add the documented host-CLI sequence to its Lefthook pre-push hook.
