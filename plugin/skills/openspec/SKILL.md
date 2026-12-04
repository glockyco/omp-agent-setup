---
name: openspec
description: Answer OpenSpec questions, check a change's status or next step, or route ambiguous or multi-step OpenSpec requests. Use for OpenSpec skill refresh requests, not for work that clearly matches a focused workflow.
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
  references: "4dc55c469b49"
---

Use a focused workflow directly when the request clearly matches one. Use this router for help, status, ambiguous requests or requests spanning several steps.

## Help and status

- For general OpenSpec questions, read `references/answers.md`. Do not look up a project root unless the answer needs project data.
- For a request to refresh the skills: Get the OpenSpec skills through OMP's managed `personal@glockyco` plugin. Follow its upgrade procedure in the [plugin README](https://github.com/glockyco/omp-agent-setup#upgrade). Do not refresh or install project copies. For an explicit request to inspect the OpenSpec CLI, `openspec update --help` and `openspec update --dry-run --json` are read-only.
- For status or what to do next, read `references/where-things-stand.md`. It is read-only.

## Choose the workflow

| Request | Route |
|---|---|
| Explore a problem or idea | `openspec-explore` |
| Draft a whole plan, scaffold only, create the next artifact or finish an existing plan | `openspec-propose`. Stop after the requested planning work, even if implementation was also requested. |
| Revise existing planning artifacts | `openspec-update-change` |
| Implement tasks in a named or active change | `openspec-apply-change` |
| Sync deltas and leave the change active | `openspec-sync-specs` |
| Archive a finished change | `openspec-archive-change` |
| Verify implementation, archive several changes or learn the workflow on a first run | Read `references/without-skills.md` for these operations. They do not have separate skills. |

If the intent is ambiguous, ask which route the user wants. For decisions, approvals or questions that need an answer before continuing, read only `skill://compare-options/references/question-card.md`. Preserve the scope of the question and any separate approval required here.

When handing off a workflow, pass any already resolved root, store and current change list. Otherwise let the workflow resolve them when it needs them. For several steps, run them in order and honor every stop and consent boundary. A failed sync does not lead to archive.

If a focused workflow is not available, read `references/without-skills.md` for what remains safe. Do not install project copies of the skill.
