# Proposal

## Why

The personal policy made agents reopen every site after logging out to confirm the login page. Together with finance instructions that said to log out, agents logged out of every bank and pension portal after each look, so each further step needed a new login and a new approval on the phone.

## What Changes

- The personal policy no longer mentions logging out of websites, and it forbids directing agents to log out.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `personal-policy`: the short personal policy requirement is replaced by one without the website logout check.

## Impact

- `plugin/rules/personal-policy.md`: the logout bullet is removed.
- Release version bump in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json`.
