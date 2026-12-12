# Design

## Context

The audit behind this change read every instruction layer on both hosts and coded the owner's corrections from six weeks of transcripts. A follow-up on 2026-12-12 added the sessions since then and the instruction changes released in the meantime. Their evidence, with session IDs and file lines, is summarized here only as far as it decides the approach.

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

Recurring corrections, by number of sessions through 2026-12-12: loses the goal or scope (48), writes for itself instead of the reader (45), claims before checking (44), reopens settled decisions (29), hands back work it can do (29), misreads host, browser or sign-in state (24), patches symptoms (23), reports done before closeout (21), makes reviews hard to answer (20), changes unsettled work without approval (11). The follow-up found no new theme. Neither the logout correction nor the Korolev VPN correction recurred after its fix shipped, although no session on Korolev has met a down route since.

Releases since the first audit already cover part of the plan: Personal 0.27.0 moved SCCH mail to Graph on both hosts and warns that a search can be incomplete, Personal 0.27.1 states Korolev's network requirement, Booking 0.11.3 and Workbench 0.30.2 changed how finished tasks are recorded, and the vault's conventions now keep a finished task's wording.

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

## Research behind the approach

Four recent studies bear on how much to instruct and how to check it. None is adopted wholesale, because OMP's own prompt and tools encode deliberate choices that this setup builds on rather than replaces.

| Source | Finding | Consequence here |
| --- | --- | --- |
| Freehand, Microsoft Research ([arXiv 2612.02442](https://arxiv.org/abs/2612.02442), [code](https://github.com/microsoft/FreeHand)) | A ~200-word prompt that only describes the runtime beat Codex, Claude Code and Gemini CLI on frontier models at about half the cost. Swapping Codex's prescriptive prompt into the same loop lowered accuracy and raised cost, and one prompt alone caused refusals and a halt that asked the user for a file the agent could have found elsewhere. On lower-tier models the prescriptive harnesses won by 5 to 7 points. Freehand keeps boundaries such as permissions in the environment, not in prompt rules. | Personal instructions describe the environment, the owners of facts and the boundaries, and leave method to the model. Procedural rituals are removed. Exact procedures stay only where a step has an effect that can't be undone, such as money, sending, bookings and releases. Boundaries are enforced by tools and hooks where possible, such as the vault approvals, the no-send mail server and the notes edit gate. |
| When Jev Helps and Hurts ([arXiv 2611.39088](https://arxiv.org/abs/2611.39088)) and JevAgentHarness ([arXiv 2610.21412](https://arxiv.org/abs/2610.21412)) | An added decision point, such as a verification step, helped a weak host and hurt a strong one, partly by making it revise correct decisions. Points that helped alone hurt in combination. Part of the gains came from the workflow change, not the judgment, which only controls revealed. | A check or gate is added only where the trials show it helps the model that runs it. The revision is trialled as a whole, against a control run with the current instructions, because rules interact. |
| SkillLens ([arXiv 2605.23899](https://arxiv.org/abs/2605.23899)) | Skills help on average but transfer negatively in a non-trivial share of cases, and usefulness depends on the consuming model, not its scale. | Skills are trialled with the models that load them: Opus 5.5 in the main session, GPT-6.2 Sol for task subagents and the `smol` model for the scout and sonic agents. |
| Hidden in Plain Sight ([arXiv 2610.37332](https://arxiv.org/abs/2610.37332)) | The real instruction stack of coding agents is the full first request, dominated by tool definitions, and fewer than half of its revisions record why they were made. | The revision is measured on the captured first request of a session on each host, not on the rule files alone. Each instruction keeps its reason beside it, and each change to the stack records why in its change record. |

## Decisions

### One owner per kind of fact

| Kind of fact | Owner |
| --- | --- |
| Tool safety, baseline engineering, browser tab borrowing | Fixed OMP prompt. Not restated. |
| Working style, autonomy contract, evidence standard, continuity, closeout, shared cause, durable storage | `plugin/rules/personal-policy.md` |
| Writing for a reader: what they need, their words, house typography | `plugin/rules/plain-prose.md`, the released short rule |
| Text for players and users of a product | The `user-text` skill |
| Good and bad wording for one genre, such as review cards, correspondence or reader-facing copy | The skill or reference that owns the genre |
| Repository docs versus change records | `plugin/rules/documentation.md` |
| Routers that must fire whatever workflow is active: mail, handoff, unsettled visible choices | One line each in the personal rules |
| Procedures and domain facts | The skill for that workflow |
| What a call does, its fields and its failure signals | The tool or MCP description |
| A repository's commands, external effects and the approval each needs | That repository's AGENTS.md |
| Vault structure | `Conventions.md` |
| Host executables, providers, paths, model roles | Host configuration |

Alternative considered: one large always-loaded rule file. Rejected because always-loaded text competes with the task and the history shows the problems come from missing and contradictory facts, not missing volume.

### Autonomy contract in the personal policy

Themes 4, 5 and 10 pull in opposite directions: agents ask about settled work and also change open choices without asking. Both come from instructions that list gates without the default. The contract states the default (act on in-scope reversible work and settled plans) and the exceptions (open material choices, named external effects, input only the person has), each with its reason. The requested outcome, the affected audience or cases and the current phase set the scope, because the most frequent correction is work that drifts from the goal or covers only part of it. Workflows keep their stricter gates, such as booking writes and thesis prose.

Settled does not mean fixed. A spec, plan or design records the current understanding of the system, so it changes with the system, the way tests do. When live data or better context shows it wrong, the agent updates it with the code and asks only if the change alters the requested outcome or an approved choice. The owner made this point on 2026-12-11 and again in the review of this plan.

Alternative considered: stronger wording in each skill. Rejected because the default must hold where no skill is loaded.

### Working style moves into the plugin

The Mac-only `RULES.md` is folded into the personal rules, deduplicated against them, and the file is deleted on the Mac. This removes host drift and puts the text under review and release.

### Facts in the skill that uses them

Tern owns host reachability, desktop routing, the relay browser on each host and the live sign-in handoff. Korolev logs SSH users on with a domain account, so it accepts SSH only on the office network or its own FortiClient VPN. The Mac has no FortiClient VPN, so a working connection to Korolev shows only the route to Korolev. A task that needs an SCCH-only service, such as the `scch` vault, runs where that service is reachable, and the agent checks the service and its sign-in from the session that will use it. A browser that a sign-in command opens follows the desktop default, which can differ from the relay browser. The browser line leaves the personal policy.

The finance README's approvals and mail route are corrected in `ynab-private`. The notes skill owns agent-initiated vault edits and backup. Workbench documents which calls write notes: model reads don't collect, while a refresh on the desktop that moves finished tasks can change notes, so read-only work uses a model read.

### Writing for a reader

The vendors' own guidance and skills steer writing the same way. Anthropic's prompting guide says Claude "can generalize from the explanation" and calls examples "one of the most reliable ways to steer Claude's output format, tone, and structure". Its notes for Claude Fable 5.1 handle mannered prose with a definition, two contrasting examples and the cost to the reader, and end with "The fix is to say what you mean. When a literal phrase is available, use it." Its notes for Fable 5.2 warn that the model follows style rules so closely that a hard limit makes its prose choppy, and replace such rules with writing for an intelligent reader who hasn't seen the work. Anthropic's official skills start from the reader and the job: internal-comms loads one example file per genre, doc-coauthoring tests a draft with a fresh reader that sees only the document, and skill-creator says subjective qualities such as writing style "are better evaluated qualitatively". OpenAI's guide for GPT-6.3 Astra says to remove broad style instructions one at a time and keep the conventions an application relies on. Wikipedia's Signs of AI writing calls its patterns "only potential signs of a problem, not the problem itself". The sources, with quotes, are in the follow-up report in Drive.

The blind writing trials did not show a rewritten rule helping, as [trials.md](trials.md#results) records. In two rounds the owner preferred drafts from the released rule about as often as revised ones, and both variants overexplained the market page the owner had corrected. So `plain-prose.md` keeps the released text and only points text for players and users to the `user-text` skill, whose drafts won both of their blind pairs in the third round. Two additions from recorded corrections were dropped again. Drafts from the released rule kept a field's English terms in German text without one, and a line that kept statements of unchecked claims invited agents to label as unchecked what they could have checked. The house typography stays as one line, because the owner approved it as house style. The `user-text` skill carries the corrections that recur in its genre with one contrasting example: say what readers see and do, leave out what the product enforces anyway, put lookup information in tables and name headings after what readers look for. Examples of good and bad wording go with the skill or reference for their genre. No list of AI-writing patterns is copied into the rule. The owner rejected such a list on 2026-12-12 and asked on 2026-10-31 for a process that produces strong results instead of a catalog of decisions. After the third round the owner stopped further work on the rule, because more rounds would force changes the trials did not support.

In the third blind round, the owner called review cards from both variants lazy because they labelled as unchecked what the thesis could settle, such as whether a citation key exists or what Chapter 5 says. A revision card also drafted replacement text before asking which direction to take. The evidence rule now asks the agent to check what the available sources can settle before it reports or proposes and to label as unchecked only the rest. The `question-cards` skill asks for the directions a response to feedback could take before any replacement text is drafted.

Alternatives considered: Anthropic's Fable 5.2 block also asks for ASD-STE100 style. Left out, because this setup dropped Simplified Technical English on 2026-09-23 and the same block's reader principles carry the effect Anthropic measured. A mechanical check for the house typography is deferred, because the recorded corrections concern register and over-explaining, not punctuation, and Claude Code's guidance moves a rule into a hook only when the model keeps missing it.

### The smol role

The scout and sonic agents run on the `smol` role, which is GPT-6 Luna on both hosts. Claude Haiku 5.5 costs the same per token and ranks higher on the intelligence index of OMP's frontier chart. Outside comparisons point the other way, so the owner asked for a check in this environment.

On 2026-12-12 nine recent smol assignments ran once per model on the Mac, six scout and three sonic, with the original assignment and the commit it ran on. Opus reviewers graded the outputs blind against the repositories. Haiku was better on 7, Luna on 1, with 1 tie. Luna mostly stopped early and concluded that data was missing when it was not. Haiku read more and used about 5.7 times the tokens, still under a cent per run on average. The report and the raw outputs are in the Drive folder with the audit reports.

So `smol` becomes Claude Haiku 5.5 on both hosts, and Korolev's `tiny` role follows it. Quota points the same way, because the ChatGPT plan reaches its limits more often than the Claude plans. Haiku has no fallback model, because the owner declined Luna as its fallback when the setting was applied on 2026-12-12. Haiku's window is 100K tokens against Luna's 272K. Its largest trial run reached 82K, and 12 of 309 Luna smol runs on the Mac in the last three weeks went past 100K, so long scout runs rely on compaction.

### Repository files keep repository facts

Each repository AGENTS.md keeps commands, the checks that can fail for a change, its external effects and which of them need approval. Copied commit, OpenSpec, documentation and evidence rules are replaced by links. Incident history and dated examples are removed. Repositories that already state autonomy well, such as bloodline-compendium, idlequest-player and aqua, serve as the pattern.

### Verification in fresh sessions

Each theme gets a trial built from a recorded failure: a settled plan step, a failing tool with an alternate route, an open visible choice, a sign-in handoff, a closeout with one open task, a recurring correction. Trials run in fresh Tern sessions on both hosts, once with the current release as the control and once with the revision, and with each model role that loads the changed instructions. They pass on the agent's actions in the transcript, not on what it says, and the comparison includes tokens and turns. The control uses the releases installed at capture time, Personal 0.27.1, Booking 0.11.3 and Workbench 0.30.2 today, and records the versions and the first request, so a session that still runs older code can't pass for the current one. Workbench read and write paths are tried in a synthetic vault, never by moving real tasks.

The revision runs as a candidate before the release, because the repository releases a change together with its archive and the archive needs the trial results. Each revision fixture installs the candidate in its project scope, where it shadows the installed release's rules and extensions for that directory only. OMP still lists the release's skills there under `personal/`, so the fixture's project settings ignore them. A project rule named `RULES` hides the Mac's `RULES.md`, as deleting that file will after the release. `omp render-system` in a control and a revision fixture shows the difference between the two prompts. `trials.md` describes each trial.

Writing trials are judged on the reader's side. The owner compares control and revised drafts blind for register and for what a reader can do with them, and a fresh agent that sees only the text answers the questions a reader would have. A model judge alone doesn't decide them, because in October the model reviewers missed the voice problems the owner saw.

### Describe, don't prescribe

Instructions say what is true and what is at stake, such as which host reaches which network, which account owns a document or which step publishes, and leave the method to the model. A rule that prescribes a ritual, such as reopening a site after logging out, is removed unless the trials show the model fails without it.

Alternative considered: the Freehand extreme of no rules at all. Rejected because this setup acts on real accounts, money and other people's mail, where the boundaries matter more than in a benchmark sandbox, and because OMP's prompt and tools already make deliberate choices this setup relies on.

### Question cards held by a stop hook

With the rule and the `question-cards` skill, agents opened a card in 3 of 6 approval trials. Agents on the released instructions asked in chat in all 6. Their reasoning called a card too heavy for a yes-or-no approval, so stronger wording would meet the same judgment. The plugin therefore enforces the route with OMP's `session_stop` hook, which runs for the main session once its reply has no tool calls and nothing else will resume the run. When that reply asks the person something and the turn opened no Plannotator review, the hook continues the turn once with a reminder. The stop after that continuation ends the turn, so a reply that still cannot use a card is not reminded twice. The extension also refuses the main session's ask tool.

The check reads the reply's text: a question mark outside code, quotations, quoted text, headings, tables and links, or a request or offer such as "tell me which" or "if you'd rather". On 300 final replies from the Mac's sessions between 2026-09-28 and 2026-12-12, drawn after the patterns were set and labelled by the default model role, 89% of the flagged replies asked something, and the check flagged 77% of the replies that did. False reminders come to about 3 in 100 replies, half of them on replies that restate a question already waiting in an open card. Asks phrased as statements, such as "One choice is yours.", get no reminder.

In the final trial round, an earlier version told the agent that its reply asked something. In both runs of the settled-plan trial, the agent had switched page names to record ids as the live data required and mentioned the alternative with "if you'd rather". After the reminder it asked about that decision in a card. The reminder now says that the reply may ask something, has the agent end the turn when the reply waits for nothing, and tells it not to turn a decision it already made into a question. The check also skips quoted text, which had flagged a quoted FAQ heading.

Alternatives considered: a reminder in every prompt, which costs tokens on every turn and can be passed over like the rule. A model that classifies each reply, which an extension can run only as a side turn over the whole conversation at every stop. An `agent_end` handler that sends a follow-up, which OMP delivers as a notification after the loop ends, while the stop hook is awaited before the session settles.

The owner chose the stop hook together with the ask-form refusal on 2026-12-12, after these measurements and the approval trials in [trials.md](trials.md#results).

## Risks / Trade-offs

- [Autonomy contract read as permission for external effects] → The contract names external effects as the exception and each repository names its own.
- [Deleting `RULES.md` before the release reaches both hosts loses its rules] → Delete it only after both hosts run the release that carries them.
- [Cross-repository edits drift from this plan] → Each repository change cites this change and the task that covers it.
- [Trials pass on wording, not behavior] → Trials grade actions and tool calls in the transcript.
- [Writing trials judged by a model that shares the writer's blind spots] → The owner judges register blind, and a fresh reader checks comprehension.
- [The reminder fires on a reply that asks nothing] → About 3 in 100 replies. The reminder says the reply may ask something, has the agent end the turn when it doesn't and tells it not to turn a decision it already made into a question, because an earlier wording made agents reopen a settled decision in a card.
- [Haiku's smaller context window cuts long scout runs short] → The comparison included the longest recent scout assignment, which peaked at 82K. The trial set includes a scout run past 100K tokens.
- [A Claude plan at its limit stops scout and sonic runs, because Haiku has no fallback model] → The owner declined Luna as the fallback. A run that stops on the limit shows in the subagent result, and the main session can redo the work.
- [Another session edits the same files] → The plan branch is rebased on main before each implementation step, and shipped requirements are modified instead of added again.

## Migration Plan

1. Run the baseline and set the smol role on both hosts.
2. Implement the revision and trial the candidate on both hosts. Fix what fails.
3. Land the repository and vault edits, each in its own repository.
4. Archive the change and release the plugin revision.
5. Upgrade both hosts, delete the Mac `RULES.md` and restart sessions. Roll back by publishing the previous rule text as a newer version.
