---
name: compare-options
description: Compare visible wording or design choices before they ship in any project, including posts and choices made during other or delegated work.
---

# Compare options

Ask which visible wording or design option to ship. Draft and check the options yourself. Reviewers and persona trials check facts and find defects. The person chooses.

## Choose the path

Use the short path for one label, button caption or sentence that does not move the layout. Use the full path for more than one sentence, any layout change, a visual design choice or a post about the project.

### Short wording

Draft two or three options plus the current text. Check the project's written text rules and approved wording. Put the options in one question card and include one screenshot showing the text in place at its usual width. Do not search for references or take screenshots at multiple widths.

### Full comparison

1. Frame the decision in the real product with real data. State what the reader needs to do or understand. Read the surrounding content and fix or report related defects. In a post, keep one topic and show its link once.
2. Ask what each element and sentence lets the reader do. Include an option that leaves out any element they may not need.
3. Search the project's specs and notes vault for relevant earlier decisions, including from other projects. Explain what transfers and check whether it still holds.
4. Find relevant references people wrote. Use the actual product as a visual reference where applicable. Borrow structure, not wording, from examples written by agents. Quote and link only references that answer the question.
5. Draft two to four options that differ in structure, plus the current version. Keep the context the reader needs to act. State game behavior only as observed in the running game or a recording of the same build.
6. Show each option in place at matching widths in the actual host or a preview you own. For responsive pages, include a phone width and each width where the layout changes. For fixed surfaces, use their actual size. Do not change a borrowed tab to render variants. Inspect every screenshot and fix or report defects in line breaks, alignment and sizing before review.

## Ask, apply and record

Check each option against the project's written text rules and approved wording. Say which rule or wording an option breaks and what decides between options. Mark a recommendation with a reason and offer "None of these".

Write the comparison in a project Markdown file, Git-ignored in a public repository. Open it in Plannotator and name the decision, options and recommendation beside the link in chat. If Plannotator cannot open, name the file and ask in chat instead.

Apply the answer and verify the chosen option in its actual host. Record the current rule or wording with its scope, one exact example and a short reason when needed, in the project's OpenSpec specs or active change, or under Notes in its vault item if there is no repository. Replace an earlier record on the same subject. Do not record options, comparison history or inferences. If a fact changes the approved choice, open a new comparison.

When an answer rejects the options, fix what it names, check the rest of the page for the same problem and keep what earlier answers approved unless the new one changes it.

Give a subagent the skill path when its work includes visible wording or design. It returns options without committing, pushing or deploying them.

## Question card

Plannotator shows each card with its choices, a field for another answer and a note, and returns the answers at the top of its feedback.

```markdown
:::question
How should the knee guards' bug read?

Recommended: A: the armor counts only after another piece

- [ ] A: the armor counts only after another piece
- [ ] B: no armor while they are the last piece
- [ ] None of these

Why: A says when the armor counts and what to do in one sentence.
:::
```
