# Design

## Context

The audit behind this change read every instruction layer on both hosts and coded the owner's corrections from six weeks of transcripts. Its evidence, with session IDs and file lines, is summarized here only as far as it decides the approach.

Instruction layers today, in load order:

| Layer | Loaded | Where it lives |
| --- | --- | --- |
| Fixed OMP prompt | Always | Upstream, not editable here |
| `~/.omp/agent/RULES.md` | Always, Mac only | Unmanaged file, absent on Korolev |
| Personal rules: personal-policy, plain-prose, documentation, mail, compare-options, project-handoff | Always | `plugin/rules/` |
| Skills: 16 personal, booking, Workbench, Obsidian | On demand | Plugins |
| Tool and MCP descriptions | Always, per tool | `plugin/extensions/`, `plugin/mail/server.py`, other plugins |
| Repository AGENTS.md, CLAUDE.md, `.omp/rules` | Per repository | 13 Mac repositories, more on Korolev |
| Vault notes read by agents | On demand | `Conventions.md`, `Weekly review.md`, `Booking.md` |
| Writer agent and `config.yml` | Per host | Mac only for the writer role |

Recurring corrections, by number of sessions: loses the goal or scope (39), writes for itself instead of the reader (36), claims before checking (35), reopens settled decisions (24), hands back work it can do (22), misreads host, browser or sign-in state (20), reports done before closeout (17), patches symptoms (17), makes reviews hard to answer (12), changes unsettled work without approval (11).

## Goals / Non-Goals

**Goals:**

- Each fact has one owner, and every other place links to it.
- The instructions say where the agent acts on its own, not only where it must stop.
- Each instruction states a fact and its reason, in positive form, so agents can apply it to cases it does not name.
- Both hosts load the same instructions.

**Non-Goals:**

- Editing the fixed OMP prompt or upstream repositories such as oh-my-pi and Plannotator.
- Rewriting skill procedures that work, such as the booking approval gate, beyond moving facts to their owner.
- Adding a rule for any single incident that the history does not show recurring.

## Decisions

### One owner per kind of fact

| Kind of fact | Owner |
| --- | --- |
| Tool safety, baseline engineering, browser tab borrowing | Fixed OMP prompt. Not restated. |
| Working style, autonomy contract, evidence standard, continuity, closeout, shared cause, durable storage | `plugin/rules/personal-policy.md` |
| Voice and punctuation | `plugin/rules/plain-prose.md` |
| Repository docs versus change records | `plugin/rules/documentation.md` |
| Routers that must fire whatever workflow is active: mail, handoff, unsettled visible choices | One line each in the personal rules |
| Procedures and domain facts | The skill for that workflow |
| What a call does, its fields and its failure signals | The tool or MCP description |
| A repository's commands, external effects and the approval each needs | That repository's AGENTS.md |
| Vault structure | `Conventions.md` |
| Host executables, providers, paths | Host configuration |

Alternative considered: one large always-loaded rule file. Rejected because always-loaded text competes with the task and the history shows the problems come from missing and contradictory facts, not missing volume.

### Autonomy contract in the personal policy

Themes 4, 5 and 10 pull in opposite directions: agents ask about settled work and also change open choices without asking. Both come from instructions that list gates without the default. The contract states the default (act on in-scope reversible work and settled plans) and the exceptions (open material choices, named external effects, input only the person has), each with its reason. Workflows keep their stricter gates, such as booking writes and thesis prose.

Alternative considered: stronger wording in each skill. Rejected because the default must hold where no skill is loaded.

### Working style moves into the plugin

The Mac-only `RULES.md` is folded into the personal rules, deduplicated against them, and the file is deleted on the Mac. This removes host drift and puts the text under review and release.

### Facts in the skill that uses them

Host facts, including the Korolev and VPN relation, browser per host and sign-in handoff, go into the Tern skill. The browser line leaves the personal policy. The finance README's approvals and mail route are corrected in `ynab-private`. Vault backup is described only in the notes skill.

### Repository files keep repository facts

Each repository AGENTS.md keeps commands, the checks that can fail for a change, its external effects and which of them need approval. Copied commit, OpenSpec, documentation and evidence rules are replaced by links. Incident history and dated examples are removed. Repositories that already state autonomy well, such as bloodline-compendium, idlequest-player and aqua, serve as the pattern.

### Verification in fresh sessions

Each theme gets a trial built from a recorded failure: a settled plan step, a failing tool with an alternate route, an open visible choice, a sign-in handoff, a closeout with one open task, a recurring correction. Trials run in fresh Tern sessions on both hosts after the release, and pass on the agent's actions, not on what it says.

## Risks / Trade-offs

- [Autonomy contract read as permission for external effects] → The contract names external effects as the exception and each repository names its own.
- [Deleting `RULES.md` before the release reaches both hosts loses its rules] → Delete it only after both hosts run the release that carries them.
- [Cross-repository edits drift from this plan] → Each repository change cites this change and the task that covers it.
- [Trials pass on wording, not behavior] → Trials grade actions and tool calls in the transcript.

## Migration Plan

1. Release the plugin revision and upgrade both hosts.
2. Delete the Mac `RULES.md` and restart sessions.
3. Land the repository and vault edits, each in its own repository.
4. Run the trials on both hosts. Roll back by publishing the previous rule text as a newer version.
