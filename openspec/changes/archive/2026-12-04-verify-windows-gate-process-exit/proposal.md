# Proposal

## Why

Installed-release teardown can fail on Windows after a force request has already started termination. The gate needs to distinguish an exiting process from an unowned PID or a process that actually survives teardown.

## What Changes

- Give RPC shutdown time to drain output after sending EOF before forcing termination.
- Terminate creation-qualified Windows processes through their handles and wait for those handles to signal before deleting owned state.
- Keep detached worker discovery limited to the exact executable and disposable home.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `personal-omp-plugin`: Verify Windows installed-release process exit through native handles and preserve the positive and negative release scenarios.

## Impact

Only the installed-release gate and its tests change. The marketplace payload and official runtime pin stay unchanged.
