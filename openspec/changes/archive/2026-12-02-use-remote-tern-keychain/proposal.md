# Proposal

## Why

An OMP agent launched in an SSH shell on the Mac could not read the login keychain. It took a valid GitHub credential for an invalid one and reset the vault's local branch instead of synchronizing by rebase.

## What Changes

- Route remote work through the destination host's Tern daemon so programs inherit that host's desktop session.
- Require keychain access for Mac vault fetches and pushes, and report credential failures without resetting the branch.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `personal-omp-plugin`: Update the Tern and notes skills' remote session guidance.

## Impact

The plugin's agent instructions change. Git configuration, remotes, and the existing safe rebase and staging procedure do not.
