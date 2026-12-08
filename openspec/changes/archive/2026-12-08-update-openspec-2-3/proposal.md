# Proposal

## Why

The plugin and fleet validator need a shared OpenSpec 2.3.0 selection. The new generator changes workflow text and introduces project-configured lifecycle actions that the plugin must not treat as workflow authorization.

## What Changes

- Select OpenSpec 2.3.0 and regenerate its Nix package inputs, reusable workflow pin, documented hook mirrors and installed skills.
- Preserve the installed workflow policies for root selection, planning, apply, sync and archive. Keep the router's read-only guidance and guarded CLI archive fallback after upstream removes the reference.
- Use the CLI's read-only creation instructions for project context without taking lifecycle action instructions as part of a workflow.
- Publish the regenerated plugin under a new matching release version.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `fleet-openspec-validation`: select the 2.3.0 CLI for native and retained Nix builds and shared validation.
- `openspec-workflow`: preserve project context and workflow authorization boundaries on the 2.3.0 generator.

## Impact

The generated payload, dependency inputs and version mirrors change. The reusable workflow interface and retained `lib.openspecCheck` interface stay unchanged. Host CLI updates belong to `nix-config`.
