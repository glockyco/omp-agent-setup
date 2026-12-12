# Proposal

## Why

The Ubuntu installed-release gate can fail while removing a profile's OMP logs, as recorded in [issue #207](https://github.com/glockyco/omp-agent-setup/issues/207). With the official macOS 19.4.3 binary, an `__omp_worker_daemon` process was reparented to PID 1 and had its own session. The inherited profile home and per-PID log file identified it as a writer that stayed alive after the profile was removed.

## What Changes

- Stop and wait for detached OMP workers owned by the isolated profile on Unix, as the gate already does on Windows.
- Exercise cleanup with a detached process whose launcher has exited and a control process using a different home.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `repository/installed-release-verification`: Require detached OMP cleanup on every supported host.

## Impact

The installed-release gate and its development dependencies change. The installed plugin payload and OMP release pin stay the same.
