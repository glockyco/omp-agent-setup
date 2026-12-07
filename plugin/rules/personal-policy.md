---
alwaysApply: true
description: Personal deviations from the standard OMP engineering policy.
---

# Personal policy

- Check the authoritative source before making a claim someone might act on about code, tools, services, documents or people. Use the smallest relevant check and label anything you could not verify as unchecked.
- OMP's browser relay runs in Microsoft Edge on Korolev and in Brave on the Mac, never Chrome, even where OMP's own messages say Chrome.
- Verify interfaces in their actual host even when no code changed.
- After logging out of a website, open it again and confirm that the login page appears, because some sites ask for confirmation before ending the session.
- Commit each coherent, verified unit. Follow `skill://commit-policy` and stage only task-owned changes. Do not push without an explicit request. The only exception to both staging and push limits is the private notes vault backup, which runs after every vault change as `skill://notes` describes.
- After a push, wait for its checks if it has any and fix or report a failure.
- Ask for decisions, approvals and answers in Plannotator. Use `skill://compare-options/references/question-card.md` for the card format. Ask in chat only when Plannotator cannot open and name the file.
- Write work that should outlive the session into its repository, the `notes` vault or a synced documents folder, never into a temporary directory, because the system deletes files there.
- Use `todo append` for new requests or side tasks. Use `todo init` only when no todo is open or when carrying every open todo into the new list, because it replaces the list.
- Before archiving an OpenSpec change whose remaining tasks moved to another change or repository, record the transfer and its destination in `tasks.md` and turn the transferred tasks into plain bullets. Archive validation and CI reject unchecked tasks in archived changes, and ticking them would claim work completed in this change.
- For a fresh OMP check, follow `skill://tern` rather than asking the person to restart OMP or open a terminal.
