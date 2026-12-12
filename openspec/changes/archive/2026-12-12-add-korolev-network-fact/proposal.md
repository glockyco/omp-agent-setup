# Proposal

## Why

Korolev accepts SSH only on the SCCH network or over the FortiClient VPN. Agents that saw SSH authenticate and then drop with "Connection reset by peer" treated it as an unknown SSH fault, because the Tern skill didn't say so.

## What Changes

- The Tern skill states that Korolev needs the SCCH network or the FortiClient VPN for SSH, and that a reset right after login points to the VPN first.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tern-sessions`: the skill names Korolev's network requirement.

## Impact

- `plugin/skills/tern/SKILL.md` and a patch release in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json`.
