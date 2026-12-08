# Tasks

## 1. Mail tools

- [x] 1.1 Add categories, flag and the Workbench task link to single SCCH reads and expose due date and flag clearing in `file`. Verify the task key against Workbench's test vector, that invalid requests make no changes and that search, thread and Fastmail output are unchanged.
- [x] 1.2 Read and save the flag through classic Outlook. Verify read and file tool results with Outlook bridge tests.
- [x] 1.3 Reuse Graph message lookup for both reading metadata and filing. Verify flag changes, read fallback and refusing invalid targets with the fake Graph, and keep the no-send pin.

## 2. Integration

- [x] 2.1 Set, read and clear a flag and category on the same SCCH mail with the checkout server on the Mac and Korolev. Verify the task link and read the original state back after cleanup.
- [x] 2.2 Bump the plugin version and run the mail tests, local gate and strict change validation.
