# Proposal

## Why

Across six weeks of sessions on both hosts, the owner corrected agents 259 times in 99 sessions, and the same ten themes recur: agents lose the goal, write for themselves instead of the reader, claim before checking, reopen settled decisions, hand back work they can do, misread host and sign-in state, report done before closeout, patch symptoms, make reviews hard to answer and change unsettled work without approval. The instructions behind these sessions are spread over the fixed OMP prompt, an unmanaged Mac-only `~/.omp/agent/RULES.md`, six plugin rules, sixteen plugin skills, tool descriptions, three other plugins, repository AGENTS.md files and vault notes. They state many checks and approvals but never what the agent decides on its own, repeat the same rule in several layers, contradict each other in places, and encode past incidents as prohibitions instead of facts with reasons.

## What Changes

- Give each kind of fact one owner: fixed OMP prompt, personal rules, skills, tool descriptions, repository AGENTS.md and vault conventions. Remove the copies.
- Add an autonomy contract to the personal policy: what agents do without asking, and the narrow set of things that need a person.
- Add three working rules grounded in the recurring themes: continue from settled decisions, close out against the actual state, and fix the shared cause.
- Move the Mac-only `RULES.md` into the plugin so both hosts load the same working style, and retire the unmanaged file.
- Give the Tern skill one host and sign-in map, including that Korolev is reachable over SSH only through the SCCH network or FortiClient VPN, the browser each host uses, and how to hand a sign-in pane to the person.
- Make `compare-options` trigger at the proposed edit of an unsettled visible choice, and make review cards answerable without the chat.
- Make plain prose reader-first instead of a growing list of banned forms.
- Resolve the contradictions the audit found: commits in external repositories, verification scope, Workbench writes to the vault, partial mail search results, secret delivery in command arguments, the finance README's approvals and mail route, and vault backup procedures copied outside the notes skill.
- Rewrite repository AGENTS.md files and agent-facing READMEs to keep only repository facts: commands, external effects and the approval each needs. Remove copied shared rules and incident history.
- Check the revision in fresh sessions on both hosts with trials built from the recorded failures.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `personal-policy`: adds the autonomy contract, continuity, closeout and shared-cause rules, and the managed working style that replaces the unmanaged `RULES.md`.
- `tern-sessions`: adds the host and sign-in map.
- `comparison-review`: the comparison triggers at the proposed edit, and question cards must be answerable on their own.
- `writing-rules`: plain prose starts from the reader's need and checks substantial revisions against existing human-written text.
- `structured-commit`: external repositories' commit and release authorization takes precedence over autonomous checkpoints.
- `notes-handoff`: Workbench writes to the vault follow the notes skill, and other documents link to its backup procedure instead of copying it.
- `mail-access`: search descriptions tell agents to confirm the relevant backend answered before ruling out a message.

## Impact

- `omp-agent-setup`: `plugin/rules/*`, `plugin/skills/{tern,compare-options,commit-policy,notes,finances,weekly-review,persona-trials,research-evidence,research-paper-writing}`, `plugin/extensions/vault.ts`, `plugin/mail/server.py`, `scripts/openspec-skill-policy.ts`, specs, version bump.
- Hosts: `~/.omp/agent/RULES.md` on the Mac is removed after the plugin carries its content. The writer agent definition becomes versioned.
- Other repositories, each in its own commit or pull request: `omp-booking`, `obsidian-workbench`, `ynab-private`, `nix-config`, the `notes` vault (`Conventions.md`, `Weekly review.md`, `Booking.md`), and the AGENTS.md and `.omp/rules` files of the project repositories on both hosts.
