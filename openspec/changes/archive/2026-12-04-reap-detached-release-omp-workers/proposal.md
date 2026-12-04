# Proposal

## Why

The Windows installed-release gate could finish its session checks but fail to remove a profile because a detached OMP process still held the profile's native module open.

## What Changes

Check for profile-owned OMP workers that outlive their launching process and verify their exit before removing the Windows profile.

## Capabilities

### Modified Capabilities

- `personal-omp-plugin`: Isolated Windows release profile cleanup includes detached OMP workers.

## Impact

Only the release verification harness changes. Plugin delivery and runtime behavior are unchanged.
