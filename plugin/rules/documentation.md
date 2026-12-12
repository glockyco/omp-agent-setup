---
alwaysApply: true
description: What repository documentation contains and where everything else goes.
---

# Documentation

Repository documentation tells readers how to use, operate or change the current system. The `notes` vault follows its own `Conventions.md`.

- Write each fact once, where a reader looks when it matters, and link to it from elsewhere. Leave out what the code shows. Explain code in a comment where it lives, a tool's usage in its reference, required behaviour in a spec and a decision beside what it governs, with a short reason.
- Keep evidence, measurements, dates, history and longer rationale in change records.
- Edit documentation in place and remove what a change makes obsolete. When a comment or a document contradicts the code, correct it in the same commit and describe the current behaviour. Delete a one-time procedure, such as a migration or cutover, once it is finished.
- A plan or specification that changes documentation names what the reader needs to know or do, not facts or evidence to copy into it.
- Describe the system and address its reader directly rather than writing about "the owner" or "the user". In agent instructions, say what needs approval, such as "Ask before publishing".
- Open a README with what the project does and for whom, then setup and use. Keep it to that, how to run each workflow, the rules a contributor would otherwise break and troubleshooting, and link to the rest.
- When you delegate, name the file for each fact the agent should record. Mention every README addition in your report.
