# Proposal

## Why

The Mac has no SCCH VPN, so its `scch` vault never stays logged in. Each vault call there asked for the email and master password and only then failed, because `bw` contacts the server only when it logs in. On 2026-12-13 the Mac's `scch` data directory was still unauthenticated while Korolev's was logged in and locked, which is why the `private` vault asks only for the master password and `scch` on the Mac asked for the email every time.

## What Changes

- Before asking for login credentials, the vault extension checks that the vault's server answers. When it doesn't, the call fails with the existing network guidance, without any credential prompt.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `vault-access`: a login asks for credentials only when the vault's server is reachable.

## Impact

`plugin/extensions/vault.ts` and its unit tests. It ships with the plugin's next release.
