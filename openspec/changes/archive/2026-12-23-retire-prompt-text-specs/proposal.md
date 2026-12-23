# Proposal

## Why

Seven specs restate the plugin's rules and skills in SHALL form, 62 KB for about 40 KB of prompt text. Agents read the rule or skill itself, no check compares the two, and a one-sentence change to a rule needed a proposal, a delta and an archive. The process around the text cost more than the text.

Work done in Codex from 14 to 23 December ran without any of these rules or skills. There the person asked not to use comparisons once the direction was clear, warned that skills written for weaker models can steer stronger ones wrong, and kept asking agents to go on without stopping, to look at the rendered result and to reuse what a sibling project had already learned. In OMP, one project went through more than 100 design reviews, some with 21 rounds.

The question-card reminder fired 21 times from 13 to 23 December. In 11 of them nothing waited for the person, and the only effect was one more message saying that no card was needed.

## What Changes

- Rules and skills are the only source of prompt text. A spec covers behavior that code produces or a host must provide. The seven specs that restate prompt text are removed.
- Agents make ordinary visible choices themselves and show the finished result. `compare-options` applies when the person asks for options, when a choice sets a costly direction, or before text goes out in their name.
- The personal policy tells agents to go on through a settled plan, to look at visible work beside its siblings, to read how a sibling project solved the same problem, including in Codex's session history, and to correct instructions that turn out wrong. Lines that repeated each other are merged.
- `compare-options` and `persona-trials` keep their facts and lose their step lists and templates.
- The reminder fires only when a reply asks for a decision. Offers, requests to report back and questions to other people no longer trigger it.

## Capabilities

### New Capabilities

- `question-card-reminder`: the hook that routes decisions to question cards.

### Removed Capabilities

- `comparison-review`, `personal-policy`, `writing-rules`, `personal-finances`, `research-paper-writing`, `notes-handoff` and `tern-sessions`.

## Impact

`plugin/rules/personal-policy.md`, `plugin/skills/compare-options`, `plugin/skills/persona-trials`, `plugin/extensions/question-card-reminder.ts` with its tests, `AGENTS.md` and the version declarations.
