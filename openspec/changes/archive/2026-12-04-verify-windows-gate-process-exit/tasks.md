# Tasks

## 1. Windows release teardown

- [x] 1.1 Request RPC shutdown with EOF and drain output during a bounded wait.
- [x] 1.2 Replace PID-based force requests with creation-qualified process handles and keep detached worker ownership scoped to the disposable home.

## 2. Regression coverage

- [x] 2.1 Verify that force termination still requires a signaled handle and reports a survivor, an access denial for a live target, or a failed wait.
- [x] 2.2 Verify that an RPC process can finish a delayed EOF shutdown and that terminal and detached workers are reaped without touching another profile.
