# Proposal

## Why

Across six weeks of sessions on both hosts, the owner corrected agents 259 times in 99 sessions. A follow-up through 2026-12-12 coded 67 more corrections in 11 sessions, 10 of them new, and found the same ten themes: agents lose the goal, write for themselves instead of the reader, claim before checking, reopen settled decisions, hand back work they can do, misread host and sign-in state, report done before closeout, patch symptoms, make reviews hard to answer and change unsettled work without approval. The instructions behind these sessions are spread over the fixed OMP prompt, an unmanaged Mac-only `~/.omp/agent/RULES.md`, six plugin rules, sixteen plugin skills, tool descriptions, three other plugins, repository AGENTS.md files and vault notes. They state many checks and approvals but never what the agent decides on its own, repeat the same rule in several layers, contradict each other in places, and encode past incidents as prohibitions instead of facts with reasons.

## What Changes

- Give each kind of fact one owner: fixed OMP prompt, personal rules, skills, tool descriptions, repository AGENTS.md and vault conventions. Remove the copies.
- Add an autonomy contract to the personal policy: what agents do without asking, within the requested outcome, the affected cases and the current phase, and the narrow set of things that need a person.
- Add three working rules grounded in the recurring themes: continue from settled decisions, close out against the actual state, and fix the shared cause. Settled decisions still change: specs, plans and designs evolve with the system like tests do.
- Move the Mac-only `RULES.md` into the plugin so both hosts load the same working style, and retire the unmanaged file.
- Complete the Tern host and sign-in map around the shipped Korolev network requirement: how to probe each host and its desktop, the relay browser on each host, and how to hand a sign-in pane to the person. Reaching Korolev doesn't show that another service is reachable, so the map has the agent check that service from the session that will use it.
- Make `compare-options` trigger at the proposed edit of an unsettled visible choice, and move question cards into a `question-cards` skill whose description matches every moment the agent needs the person's answer, so cards are answerable without the chat and reachable in Plannotator.
- Keep plain prose to the released short rule, with English terms kept in German text and unchecked statements kept, and give text for players and users a `user-text` skill that carries that genre's recurring corrections. Examples for a genre go with the skill or reference for that genre, not into a growing list of banned forms.
- Give fixes of code defects a `fix-defects` skill: a test that reproduces the reported case, and a run of the reported page or command and every other caller after the fix.
- Resolve the contradictions the audit found: commits in external repositories, verification scope, Workbench calls that write notes, how to act on an incomplete mail search or a draft replacement whose earlier draft couldn't be moved, secret delivery in command arguments, the finance README's approvals and mail route, and vault backup procedures copied outside the notes skill.
- Rewrite repository AGENTS.md files and agent-facing READMEs to keep only repository facts: commands, external effects and the approval each needs. Remove copied shared rules and incident history.
- Check the revision in fresh sessions on both hosts with trials built from the recorded failures, against a control run with the current release. The `smol` role that the scout and sonic agents use moves to Claude Haiku 5.5, which did better than GPT-6 Luna in a blind comparison on recent assignments.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `personal-policy`: adds the autonomy contract and its scope, continuity, specs that evolve with the system, closeout and shared-cause rules with the `fix-defects` skill, and the managed working style that replaces the unmanaged `RULES.md`.
- `tern-sessions`: completes the host and sign-in map around the shipped Korolev network requirement.
- `comparison-review`: the comparison triggers at the proposed edit, the always-applied pointer moves into the personal policy, game behavior evidence moves to the game projects' rules, and question cards move into their own skill, answerable on their own and reachable in Plannotator.
- `writing-rules`: plain prose keeps the released short rule with English terms in German text and unchecked statements, text for players and users gets the `user-text` skill, and genre examples stay with the skills that own them.
- `structured-commit`: external repositories' commit and release authorization takes precedence over autonomous checkpoints.
- `openspec-workflow`: the archive transfer rule moves from the personal policy into the archive workflow, and the apply workflow updates artifacts together with the code when they turn out wrong.
- `personal-finances`: the finance skill names its personal workflows specifically and leaves credential delivery to the `vault` tool.
- `notes-handoff`: names the Workbench actions that can write notes, keeps model reads separate from collection, and gives backup one owner.
- `mail-access`: tells agents what a failed mailbox search and a partly completed draft replacement leave unverified.

## Impact

- `omp-agent-setup`: `plugin/rules/*` (with `compare-options.md` merged into the personal policy), `plugin/skills/{tern,compare-options,commit-policy,notes,finances,weekly-review,persona-trials,research-evidence,research-paper-writing}`, `plugin/extensions/vault.ts`, `plugin/mail/server.py`, `scripts/openspec-skill-policy.ts` and the generated OpenSpec skills, `host/agents/writer.md`, specs, version bump.
- Hosts: `~/.omp/agent/RULES.md` on the Mac is removed after the plugin carries its content. The writer agent definition becomes versioned. `modelRoles.smol` on both hosts becomes Claude Haiku 5.5.
- Other repositories, each in its own commit or pull request: `omp-booking`, `obsidian-workbench`, `ynab-private`, `nix-config`, the `notes` vault (`Conventions.md`, `Weekly review.md`, `Booking.md`), and the AGENTS.md and `.omp/rules` files of the project repositories on both hosts.
