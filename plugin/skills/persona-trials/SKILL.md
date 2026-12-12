---
name: persona-trials
description: Simulate how readers, users or reviewers understand material or carry out its instructions. Run requested persona trials and test changes to required actions, such as a new install step, in private before approval or publication.
---

# Persona trials

A persona trial asks a fresh subagent to use the material as the intended participant and report where it hesitated, misread or failed. These findings are about the material, not real users. Do not present them as a user study or user feedback.

Trial a changed command, step, prerequisite or other instruction that changes what someone must do. A typo or copyedit that preserves the action needs no trial unless requested.

## Choose the kind of trial

- A reading trial gives the agent the material as text and asks what it would do. It finds unclear wording, missing steps and contradictions. It cannot show that the material works, because agents predict success where real use fails.
- A real trial lets the agent do it: install, run, use the website through the browser, reproduce the artifact. Use it whenever the question is whether the thing works.

Run reading trials while drafting. Run real trials on the intended version in private before asking for approval or, if no approval is needed, before publishing. Trials find defects. They do not choose visible wording or design. For a simulated paper reviewer, give the agent only the PDF as manuscript input and use the review questions in `skill://research-paper-writing`. For a source or claim check, use `skill://research-evidence` instead of this simulation.

## Write the prompts

Scope the trial before delegating. Give each independent trial its persona, environment and report format. Run trials that share mutable state in sequence.

- Give the agent only what the person would see, in the order they would see it: the entry link, the pages it leads to, the downloaded files. Leave out the repository, the source, earlier reports and the reason for the trial.
- A fresh subagent can still receive parent or session context outside its task prompt. Check what it can see before relying on a trial as blind. If it sees information the participant would not have, report the leak and rerun in isolation before using the finding as a blind result.
- Describe the persona by platform, prior knowledge, habits, patience, goal and starting state. Do not mention the problems you suspect, and do not ask leading questions about one step.
- Pick personas that differ where the material could fail: first-time users, people who skim, people with a broken earlier setup, other platforms, readers with limited English, experts who check what they run.
- Use fresh agents in every round and keep the persona texts unchanged between rounds, so that a second round shows whether the changes helped.

Shared context template:

```markdown
# Goal
You act as one person using <material> for real. Your persona is in the task.

# Your environment
<What the person has, where things are, and the command or tool that stands for each action the person would take.>

# Rules
- Stay in character. Read as much or as little as the persona would, and make the persona's choices, including mistakes.
- Use only what the persona knows and what you see along the way. Say so if the persona would search the web.
- Do not read <the repository and other places the person cannot see>.
- Change only <the places the person would change>.
- Report honestly. Do not invent problems, and do not smooth over real ones.

# Report
1. Actions: what you did, in order, with the commands you ran.
2. Friction: each hesitation, confusion or mistake, with the exact text involved and what you did next.
3. Outcome: where you ended up, with evidence such as screenshots, logs or output.
4. What you would change, in the persona's own words.
```

## Prepare a real trial

- List what the trial machine provides that a reader lacks, such as installed tools, settings, caches and accounts. Choose the starting state in a disposable profile, folder, account or virtual machine. Do not clear real user settings or reuse borrowed tabs as the test environment.
- Map each action to the host where the person would use it and check that mapping yourself. If the trial needs an application to stay running, use a named service in the isolated environment. Verify readiness before starting the trial and stop the service when the trial ends.
- Contain side effects such as cloud sync, telemetry, email and shared databases. Take snapshots of trial state when trials must start from the same point. Reset only the disposable state between trials and remove it when finished.

## Use the findings

- Treat each report as a claim. Confirm the outcome yourself from logs, files, the rendered page or the program's output before acting on it.
- Count how many personas hit each problem, and separate defects from wishes. Personas reliably ask for more explanation. Add text only where a persona failed or would have failed, and keep the material's own length and style rules.
- Search for the same defect elsewhere, because a wrong instruction is often repeated on other pages.
- Fix defects and run a fresh round in private. If the fix materially changes an approved choice, get renewed approval through `skill://compare-options` before applying it.
- Record the findings and fixes in the change record, not in the material.
