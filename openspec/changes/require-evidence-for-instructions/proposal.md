# Proposal

## Why

`revise-agent-instructions` added the `fix-defects` skill during its trials, after the owner had approved the plan, without asking. It was written to pass one synthetic trial whose pass criteria the agent had set itself. Its own addition was a requirement the owner never stated, a regression test with every fix, and the rest repeats the personal policy's rule about tracing a defect to its cause and OMP's own prompt. No real session on either host read it. On 2026-12-12 the owner decided to remove it.

The same revision added `user-text`, and the owner first decided to remove it too. On 2026-12-13 a writing audit on Korolev found real corrections in game guide sessions that the skill's new paragraph answers, so the owner kept it, to be judged with the other skills in the 21 December review.

A rule about how instructions get added keeps this from recurring. Studies of skills and context files point the same way: [SkillsBench](https://arxiv.org/abs/2602.12670) measures a skill by paired runs with and without it, and [Gloaguen et al.](https://arxiv.org/abs/2602.11988) found that context files did not generally raise task success while raising inference cost by over 20%, and conclude that additions should be rigorously evaluated before deployment.

## What Changes

- Remove the `fix-defects` skill and the personal policy's pointer to it. The policy keeps its rule to trace a defect to its cause, fix it there and check the other places that share it.
- `AGENTS.md` tells agents to ask the owner before adding a skill or an always-loaded rule, and to show the real sessions where agents fail without it, a run without it and what neither the model nor OMP's prompt already covers. A synthetic trial can test an addition but does not justify one.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `personal-policy`: no longer points code defects to a skill.
- `personal-omp-plugin`: a new skill or always-loaded rule needs real-session evidence and the owner's approval.

## Impact

One skill and one sentence leave the plugin, so every session on every host loads one fewer skill description. `AGENTS.md` gains one rule. It ships with the plugin's next release.
