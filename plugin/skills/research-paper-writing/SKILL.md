---
name: research-paper-writing
description: Draft, revise or review technical manuscripts, such as ML, computer vision and NLP papers, abstracts, theses and rebuttals. Use for section structure, paragraph flow, figures and tables, presenting verified evidence, or checking whether the manuscript's claims match its results before submission.
---
# Research Paper Writing

## Overview

Use this skill to rewrite a research paper into a reviewer-friendly, high-clarity draft.
Prioritize clear figures and tables, logical flow, and claims that match the evidence.

Use supplied, verified evidence for manuscript work. Load [research-evidence](../research-evidence/SKILL.md) when a citation or claim needs fresh verification, or when the task needs new literature coverage. Do not start a search just to rewrite a section.

## Core Workflow

1. Clarify the paper story before sentence-level edits.
2. Use section-specific guidance in `references/`.
3. Rewrite paragraph-by-paragraph with one message per paragraph.
4. Run reverse outlining after writing each section.
5. Check every major claim in the Abstract and Introduction against experimental evidence.
6. On a submission pass, use [Paper review](references/paper-review.md) to review the full draft as a skeptical reader. Keep checklists, reviewer notes and claim-evidence maps in chat or the change record, never in the manuscript.

## Global Principles

1. Keep one paragraph for one message only.
2. State the paragraph message in the first sentence.
3. Define new terms before reusing them.
4. Maintain sentence-to-sentence flow (cause, contrast, consequence, or refinement).
5. Treat visual quality as part of the argument.
6. Use a teaser or pipeline figure when the venue and the contribution call for one, such as a method whose steps a reader must follow in order.
7. Keep tables readable and formatting consistent.

## Paragraph Clarity Check (Important)

Use this quick test whenever the user asks whether a paragraph "flows" or is clear.

1. Read as an external reader:
   - Does this paragraph have one explicit message?
   - Does the first sentence state what this paragraph will do?
   - Are all key nouns/terms readable without hidden context?
   - Does each sentence connect to the previous one with a clear relation (cause, contrast, consequence, refinement, example)?
2. Run reverse outlining for the current section:
   - Write down thesis/main claim.
   - Write down each paragraph topic sentence.
   - Write down the evidence/explanation points under each paragraph.
   - Check mapping: topic sentence -> thesis, and evidence -> topic sentence.
   - Revise or remove any paragraph that cannot be mapped cleanly.
3. If flow is still weak, add temporary section headers and explicit transition phrases during revision, then remove unnecessary headers before finalizing.

Source reference for this check:

- `references/does-my-writing-flow-source.md`

## Section Guides

Load only the needed section file:

- Introduction: `references/introduction.md`
- Abstract: `references/abstract.md`
- Related Work: `references/related-work.md`
- Method: `references/method.md`
- Experiments: `references/experiments.md`
- Conclusion: `references/conclusion.md`

Optional example sets: [Abstract](references/examples/abstract-examples.md), [Introduction](references/examples/introduction-examples.md), [Method](references/examples/method-examples.md). Use the [paragraph clarity source](references/does-my-writing-flow-source.md) for a closer look at flow.

## Execution Rules

1. Build a mini-outline before drafting prose.
2. For each subsection, explicitly include motivation, design, and technical advantage when applicable.
3. Avoid writing style that looks like incremental patching of a naive baseline.
4. Keep terminology stable across the full paper.
5. If a claim cannot be supported by results, weaken or remove the claim.

## Output Contract

Return the revised prose in the requested format. In chat or the change record, flag major claims that still need evidence and name what would resolve them. Include an outline, checklist or claim-evidence map only when useful to the requested review.
