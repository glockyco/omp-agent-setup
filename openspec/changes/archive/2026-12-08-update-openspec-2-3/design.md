# Design

## Context

The npm generator is the source of the installed OpenSpec skills. The adapter policy changes instructions that conflict with how the plugin handles authorization, root selection or CLI archive.

## Goals / Non-Goals

- Use OpenSpec 2.3.0 creation instructions for project context without widening permission to write or run tools.
- Preserve the existing standalone store workflow and the CLI archive fallback. Do not introduce a second copy of the archive rules or a host upgrade procedure.

## Decisions

- Do not execute lifecycle actions from the installed skills. `auto` and `suggest` are project configuration, not user authorization. Either could add work outside the requested operation, including changes before a proposed plan exists or after an archive is finished. Requiring a prompt for every `auto` action would still add a second, project-defined workflow to all three operations. Instead, leave lifecycle inspection available on explicit request and leave both modes out of the workflow instructions. Lifecycle metadata errors do not override the CLI's actual root, apply or archive checks.
- Read project context and root from `openspec instructions create --json` with the selected-store flags. Fall back to the read-only context command only when an older CLI does not support creation instructions. Keep context subordinate to the planning boundary. Explore uses the same lookup before authorized creation and writes only the confirmed artifacts.
- Generate the plugin's operations reference locally because upstream no longer supplies it. Keep archive instructions in the same template for the focused skill and fallback so both enforce the task count and let the CLI update specs and move the change.

## Risks / Trade-offs

- Future upstream wording can reintroduce lifecycle execution. Fail generation when a shipped workflow retains lifecycle wording, and review the generated changes as part of the freshness gate.
- Projects relying on lifecycle actions must arrange those actions separately. The help reference explains the installed workflow's scope and the read-only inspection command.
