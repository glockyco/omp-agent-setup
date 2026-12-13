# Proposal

## Why

The personal Windows desktop runs Tern in the signed-in session. Elevated SSH needs to target that daemon rather than start another one.

## What Changes

- Add the personal desktop's SSH and daemon checks, network route and browser relay status to the Tern skill.
- Explain which daemon to use from elevated SSH and distinguish `desktop` from `desktop-ac`.

## Capabilities

### Modified Capabilities

- `tern-sessions`: Route work to the personal desktop's existing Tern daemon.

## Impact

The distributed Tern skill changes. The plugin release version advances without changing the host setup.
