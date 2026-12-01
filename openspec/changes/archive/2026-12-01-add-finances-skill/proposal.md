# Proposal

## Why

Finance requests need a discoverable entry point that directs agents to the private operating instructions without publishing the financial records or duplicating the procedure.

## What Changes

- Ship a `finances` skill for the monthly close, YNAB imports, invoice collection and tax preparation.
- Include the skill in release packaging and installed discovery checks.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `personal-omp-plugin`: Discover the finance workflow and preserve its private-data and approval boundaries.

## Impact

The plugin gains a skill, not an integration or a dependency on the private workspace at install time.
