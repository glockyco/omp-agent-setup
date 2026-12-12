# Design

## Context

Unix launchers run in their own process groups, but OMP's detached daemon uses a different session and can be reparented to PID 1. Its log writes can continue after the launcher tree is gone. Keep process-group cleanup for processes that remain in that group.

## Goals / Non-Goals

Identify and stop only processes from the candidate executable and the gate's disposable home before removing the profile. Preserve Windows ownership checks and the official OMP runtime and capabilities under test.

## Decisions

Reuse psutil to match executable and inherited `HOME` on all hosts. On Unix, force-stop the creation-qualified processes and wait for observed exit. On Windows, retain the native handle and descendant cleanup. Use the existing process exit bound and keep timeouts and ownership query failures visible. Do not retry directory deletion or disable the daemon.

The retained Nix check runs a wrapper rather than launching the actual OMP binary directly. Pass its image path separately for matching and provide psutil from the Nix Python environment.

## Risks / Trade-offs

Broader matching could terminate a concurrent OMP instance. Require both the same executable and the exact isolated home, and keep the foreign-home worker running in the regression test.
