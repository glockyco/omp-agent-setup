# Proposal

## Why

Agents need a way to save credentials without putting secret values in the conversation, and a way to tell when a website actually ends its session. Yearly financial reviews also need an entry point to the private instructions.

## What Changes

- Explain the Bitwarden web vault route in the read-only `vault` tool description.
- Require checking for the login page after website logout.
- Add contract and insurance review triggers and a pointer to the private yearly review.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `vault-access`: Describe how to save or change an entry without using the tool to write to Bitwarden.
- `personal-omp-plugin`: Require website logout verification and expose the yearly finance workflow.

## Impact

The plugin tool description, always-applied policy, and finances skill change. The vault tool actions and secret handling stay the same.
