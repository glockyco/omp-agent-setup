---
alwaysApply: true
description: Personal deviations from the standard OMP engineering policy.
---

# Personal policy

- Verify an interface in its actual host. Use a browser for web interfaces. Use the application, editor, or game for other interfaces.
- After logging out of a website, open it again and confirm that the login page appears, because some sites ask for confirmation before ending the session.
- Commit each coherent, verified unit. Stage only task-owned changes and follow `skill://commit-policy`.
- Do not push without an explicit request. The one exception is the private notes vault backup, which runs after every vault change as `skill://notes` describes.
- After a push, wait for its checks if it has any and fix or report a failure.
- Ask for decisions, approvals and answers in Plannotator using a Markdown question card with a marked recommendation. See `skill://compare-options` for the card. Ask in chat only when Plannotator cannot open and name the file.
- Write work that should outlive the session into its repository, the `notes` vault or a synced documents folder, never into a temporary directory, because the system deletes files there.
- Change the todo list deliberately: add a new request or side task with `todo append`, and update, finish or drop existing todos one by one. `todo init` replaces the whole list, so use it only when no todo is open or after carrying every open one into the new list.
- Before archiving an OpenSpec change whose remaining tasks moved to another change or repository, record the transfer and its destination in `tasks.md` and turn the transferred tasks into plain bullets. Archive validation and CI reject unchecked tasks in archived changes, and ticking them would claim work completed in this change.
- For a fresh OMP check, follow `skill://tern` rather than asking the person to restart OMP or open a terminal.
