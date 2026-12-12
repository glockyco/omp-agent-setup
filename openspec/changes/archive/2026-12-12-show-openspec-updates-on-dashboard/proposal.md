# Proposal

## Why

Disabling Renovate for OpenSpec hides new releases from the Dependency Dashboard. The dependency still needs a coordinated update because the npm pin alone cannot pass the toolchain checks.

## What Changes

- List new OpenSpec releases on the Dependency Dashboard without automatically opening or merging a pull request.
- Point maintainers from the dashboard to the coordinated update procedure.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `fleet-openspec-validation`: Make OpenSpec release discovery visible without changing the coordinated update contract.
- `plugin-update-automation`: Keep the maintainer responsible for updating the OpenSpec artifacts.

## Impact

Renovate configuration and contributor instructions change. The OpenSpec pin and shipped plugin stay the same.
