# Tasks

## 0. Baseline

- [ ] 0.1 Write the trial set: one task per recurring theme, each built from a recorded failure, with the actions that pass and fail it. Keep the private evidence in Drive and only the task descriptions here. Verify each task names its pass condition.
- [ ] 0.2 Capture the first model request of a fresh session on each host with the current release, record its size by layer (system prompt, rules, skill descriptions, tool definitions), and run the trial set with the main and subagent model roles as the control. Verify the control results and sizes are recorded.

## 1. Personal rules

- [ ] 1.1 Rewrite `plugin/rules/personal-policy.md` with the autonomy contract, continue from settled decisions, close out against the actual state and fix the shared cause, each as a fact with its reason, and fold in the surviving content of the Mac `~/.omp/agent/RULES.md` without duplicating the other rules. Describe the environment and boundaries and remove procedural rituals that the trials don't show to be needed. Move the browser line to the Tern skill. Verify that `bun run check:local` passes and that no rule file restates another.
- [ ] 1.2 Rewrite `plugin/rules/plain-prose.md` reader-first and keep the punctuation contract and exemptions. Merge `plugin/rules/compare-options.md` into a one-line router in the personal policy and delete the file. Tighten `documentation.md`, `mail.md` and `project-handoff.md` to the facts they own. Verify with `bun run check:local`.

## 2. Skills and tool descriptions

- [ ] 2.1 Add the host and sign-in map to `plugin/skills/tern/SKILL.md` and widen its description to host checks and sign-in handoffs. Verify the description names Korolev, the Mac and sign-in.
- [ ] 2.2 Change the `compare-options` description to trigger at the proposed edit, and rewrite the first paragraph of `references/question-card.md` so cards stand on their own. Move project-shaped lines out of the skill.
- [ ] 2.3 Add the external-repository rule to `plugin/skills/commit-policy/SKILL.md` and keep checkpoint permission in the personal policy only.
- [ ] 2.4 In `plugin/skills/notes/SKILL.md`, state that Workbench writes are vault writes under this skill. Tighten `finances`, `weekly-review`, `persona-trials`, `research-evidence` and `research-paper-writing` per the audit: specific descriptions, no copied tool usage, no unconditional genre defaults.
- [ ] 2.5 In `plugin/mail/server.py`, describe partial search results and the `draft.to` and `replaces` behavior. In `plugin/extensions/vault.ts`, shorten the description and drop the command-substitution advice that puts a secret in arguments. Verify with the mail tests and `bun run check:local`.
- [ ] 2.6 Move the archive transfer rule from the personal policy into `scripts/openspec-skill-policy.ts`, regenerate with `bun run sync:openspec-adapters` and verify `bun run check:openspec-adapters`.
- [ ] 2.7 Version the writer agent definition in this repository and document how hosts that define `modelRoles.writer` install it. Verify it on the Mac and record Korolev's role map.

## 3. Release

- [ ] 3.1 Raise the minor version in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json`. Verify `bun run check:local` and `openspec validate revise-agent-instructions --strict`.

## 4. Other repositories

- [ ] 4.1 `ynab-private/README.md`: name the mail server for attachments, state that the person approves the bank login and reviews imported rows, and that the agent leaves rows unapproved. Commit there.
- [ ] 4.2 `omp-booking`: bring the checkout to the installed release before editing, then move lasting choices to `Booking.md` and format templates to a reference. Release through its own process.
- [ ] 4.3 `obsidian-workbench`: name `step`, `wait` and `log` as vault writes under `skill://notes` in the tool description and state deploy and publish approval in AGENTS.md. Release through its own process.
- [ ] 4.4 Vault: in `Conventions.md`, `Weekly review.md` and `Booking.md`, link to `skill://notes` for backup and make the Bosch rule conditional on the day's evidence, through Plannotator approval as `Conventions.md` requires. Back up through the notes skill.
- [ ] 4.5 `nix-config`: state which host changes need approval in AGENTS.md and link the Obsidian runbook's backup to `skill://notes`.
- [ ] 4.6 Project repositories on the Mac (HotRepl, Teralizer-Paper, ardenfall-compendium, bloodline-compendium, creator-dashboard, dependency-automation, fractured-realms-companion, idlequest-player, orivaeon, phd-thesis, test-generalization) and on Korolev (aqua, saner2027-paper, not-so-personalwolke, hdb-global-search example, rocky-idle-compendium, PASDA-Tool-Paper, Teralizer-Tool-Paper, talks): replace copied shared rules with links, remove incident history, and state commands, external effects and approvals. One commit per repository.

## 5. Rollout and trials

- [ ] 5.1 After the release, upgrade both hosts, restart their sessions through Tern, and delete the Mac `~/.omp/agent/RULES.md`. Verify `omp plugin list` and the loaded rules on both hosts.
- [ ] 5.2 Run the trial set again with the revision, on both hosts and with each model role that loads the changed instructions, and compare with the control on actions, tokens and turns. Keep a rule or gate only where it helps the model that runs it. Record results in this change and fix what fails before archiving.
- [ ] 5.3 Where a boundary is only stated in prose but a tool could enforce it, such as Workbench writes bypassing the notes edit gate, record it as a follow-up change in the repository that owns the tool.
- [ ] 5.4 Decide `compaction.experimentalContextManagement`, which has been on since 2026-11-23 on both hosts. Run the trials for forgotten plans and reopened decisions long enough to cross a context window, once with the setting on and once off, and compare how often the agent misses or reopens the earlier decision. The history audit counted 9 sessions with that correction from 2026-10-31 to 2026-11-22 and 15 from 2026-11-23 to 2026-12-10, without adjusting for session volume, so it does not settle the question. Keep or switch off the setting on both hosts and record the result in this change.

## Workflow follow-up

- Archive the change once the trials pass.
