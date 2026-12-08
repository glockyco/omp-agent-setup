## Why

Renovate cannot see whether a package manager holds back new releases during lock file maintenance, or whether a version it updates must match another file. On 2026-12-08 those gaps stalled dependency updates in four repositories and split nix-config's OpenSpec version from its CI workflow. renovate-config now publishes a consumer check for them, and each consumer runs it in CI.

## What Changes

- Run the renovate-config consumer workflow in CI.
- Require its context on main alongside the existing cross-system contexts.

## Capabilities

### Modified Capabilities

- `plugin-update-automation`: main also requires the Renovate policy context.

## Impact

`.github/workflows/ci.yml` and main's branch protection. Runtime content and the plugin version do not change.
