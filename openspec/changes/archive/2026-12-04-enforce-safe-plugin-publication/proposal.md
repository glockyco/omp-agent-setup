# Safe plugin publication

## Why

Shipped Markdown can skip native CI, and two branches can independently pass the version check with the same bump. The default branch already publishes the plugin without waiting for a tag.

## What Changes

- Run the full native gate for every payload change.
- Check the version in all three manifests and compare runtime candidates with the current base tip.
- Require fresh checks before merge and define merge as marketplace publication.

## Capabilities

### Modified Capabilities

- `repository/ci-path-classification`: Treat shipped Markdown as runtime.
- `personal-omp-plugin`: Refer to path classification for hosted native checks.
- `plugin-update-automation`: Define the release version, branch protection and publication boundary.

## Impact

Changes the release validator, native CI selection, regression tests and release instructions. No payload or release version changes.
