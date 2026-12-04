# Design

## Context

In hosted Windows run [47359797321](https://github.com/glockyco/omp-agent-setup/actions/runs/47359797321), the emergency `taskkill` targeted the RPC root and reported no running instance. Under concurrent LSP fixtures on Korolev, `taskkill /F` reported success for foreground `__omp_supervised` workers 32124 and 52404. At the gate's failure, their handles still returned `WAIT_TIMEOUT` with exit code 1. The same handles signaled later. Windows does not complete termination until pending I/O finishes or is canceled.

## Goals / Non-Goals

- Keep ownership qualified by process creation time and keep failures visible.
- Separate the native exit decision from task-list enumeration and the time it takes to launch a utility.
- Do not change OMP, its daemon settings, LSP selection, or the release payload.

## Decisions

- Close RPC stdin and keep draining both output pipes during a bounded wait. OMP uses EOF to dispose the session and its private MCP servers. If EOF shutdown does not finish, terminate the owned tree once.
- Pin each discovered Windows process by handle, recheck its creation time, request termination on those handles, and wait on one shared deadline. A successful force request starts termination rather than proving it. The direct Win32 call avoids a new PID lookup and gives a definitive wait on the same process, including when termination races with exit.
- Keep the detached OMP lookup separate. The foreground restart worker is an ordinary child. The daemon may outlive its launching parent, and Windows allows it to break away from the parent's job. Its runtime directory is shared across OMP named profiles within a home, not across the gate's distinct disposable homes. Check the exact executable and inherited HOME before stopping it.

## Risks / Trade-offs

- Use the existing ten-second native cleanup budget for asynchronous exit. This is a bounded wait for the OS to signal, not a second termination attempt. Report survivors and wait failures.
- A daemon idle timer cannot establish the exit of a foreground process, and the pinned binary exposes no documented setting that disables the daemon. Do not rely on an idle delay for ownership or cleanup.
