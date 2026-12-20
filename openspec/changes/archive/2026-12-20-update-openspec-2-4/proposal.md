## Why

OpenSpec 2.4.1 updates the CLI and the generated Oh My Pi guidance. The central release needs one version across the generator, reusable workflow, host-hook recipe, and retained Nix package.

## What Changes

- Select the exact published OpenSpec 2.4.1 release, refresh the native and Nix locks and hashes, and regenerate the existing OMP adapters.
- Preserve OMP-only distribution, the retained Nix validation interface, and strict active and archived validation. Do not initialize Codex or write its skill discovery paths.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `fleet-openspec-validation`: pin and validate OpenSpec 2.4.1 with the same supported Node floor and repository-owned version selection.

## Impact

Central plugin release, reusable OpenSpec validation workflow, and retained Nix package. Consumer and host upgrades remain separate operations.
