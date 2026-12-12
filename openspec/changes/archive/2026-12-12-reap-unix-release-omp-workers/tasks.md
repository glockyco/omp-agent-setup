# Tasks

## 1. Release profile cleanup

- [x] 1.1 Extend the detached-worker and foreign-home control to Unix and demonstrate that it fails with the existing cleanup.
- [x] 1.2 Reap creation-qualified OMP workers on Unix before profile removal. Keep Windows cleanup intact and supply psutil and the actual executable identity to all gate entry points. Run the detached-worker regression, observe cleanup with the official binary, and validate the OpenSpec change strictly.
