---
name: persona-trials
description: Simulate how readers, users or reviewers understand material or carry out its instructions. Run requested persona trials and test changes to required actions, such as a new install step, in private before approval or publication.
---

# Persona trials

A persona trial has a fresh subagent use the material as its intended reader and report where it hesitated, misread or failed. The findings are about the material. They are not evidence about real users, so never report them as a user study.

A typo or a copyedit that keeps the action the same needs no trial.

## Choose the kind

- A reading trial gives the agent the text and asks what it would do. It finds unclear wording, missing steps and contradictions, but not whether the thing works, because agents predict success where real use fails.
- A real trial has the agent do it: install, run, use the site in a browser. Use it whenever the question is whether the thing works, on the version that will ship, before asking for approval or publishing.

For a simulated paper reviewer, give the agent only the PDF and the review questions in `skill://research-paper-writing`. To check sources or claims, use `skill://research-evidence` instead.

## Set it up

- Give the agent only what the person would see, in the order they would see it. Leave out the repository, earlier reports, the reason for the trial and the problems you suspect. Check what else the subagent can see, and rerun in isolation if it saw more.
- Describe the persona by platform, prior knowledge, habits, patience, goal and starting state. Pick personas that differ where the material could fail, such as first-time users, people who skim, people with a broken earlier setup and readers with limited English.
- Tell the agent to stay in character, make the persona's mistakes, change only what the person would change and report honestly. Ask for the actions in order, each hesitation with the exact text involved, and the outcome with evidence.
- For a real trial, list what the machine has that a reader lacks, such as tools, settings, caches and accounts. Use a disposable profile, folder or account, contain side effects such as sync, telemetry and email, and remove only that state afterwards.
- Run trials that share state one after another.

## Use the findings

- Confirm each reported outcome yourself from logs, files or the rendered page.
- Count how many personas hit a problem and separate defects from wishes. Personas always ask for more explanation. Add text only where one failed or would have failed.
- Search for the same defect elsewhere, fix it and run a fresh round with the same persona texts and new agents.
- Record findings in the change record, not in the material.
