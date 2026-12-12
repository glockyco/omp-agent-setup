---
name: compare-options
description: Use before you propose or apply a material change to visible wording, layout or framing while the choice is open, including a change to an approved version. Shows the options in a private preview and gets approval before the version that will ship changes.
---

# Compare options

Compare an open choice that materially changes what readers see, understand or do. A cover line, a different layout or the framing of a public post can be a choice. Ordinary drafting, applying exact approved text and fixing a typo or a factual error with one clear correction are not choices. Do not ask for a decision the request, an earlier approval or the evidence already settles.

Work in an isolated file or preview you control. Read the real artifact for context, but do not edit the file, page or draft that will ship, even if it is unpublished, until the person chooses. Do not commit, push or deploy variants. A preview is not a verified checkpoint. Have subagents read this skill and return options, not changes to the artifact that will ship.

## Choose the path

Use the short path for one label, caption or sentence that does not change layout. Use the full path for a choice spanning multiple sentences, a layout or visual change, or a post about the project. Compare text as text when the choice does not depend on rendering.

### Short wording

Draft two or three options plus the current text, if any. Check the project's text rules and approved wording. For a label or caption in an interface, show one screenshot at its usual width. Otherwise show the surrounding text. Do not search for references or take screenshots at multiple widths.

### Full comparison

1. Name the decision and what the reader needs to do or understand. Read the current artifact and include the actual context and data the reader needs. Fix or report related defects separately. In a post, keep one topic and show its link once.
2. Ask what each element and sentence lets the reader do. Include an option that leaves out any element they may not need. For a setting's help text, "Shows how far each marker is from you" tells a player what they get. "Toggles the distance readout, which updates every frame and hides while a weapon slot is broken" describes the implementation and a case they won't meet.
3. Search the project's specs and notes vault for relevant earlier decisions, including from other projects. Explain what transfers and check whether it still holds.
4. Find relevant references people wrote. Use the actual product as a visual reference where applicable. Borrow structure, not wording, from examples written by agents. Quote and link only references that answer the question.
5. Draft two to four options that differ in structure, plus the current version if there is one.
6. For layout or visual choices, show each option in place at matching widths in the actual host or an isolated preview. For responsive pages, include a phone width and each width where layout changes. For fixed surfaces, use their actual size. Never change a borrowed tab to render variants. Inspect each screenshot and fix or point out defects in line breaks, alignment and sizing. For a text-only choice, show the current excerpt and the proposed text in context in the review. Do not make screenshots for plain text posts, docs or manuscript prose when appearance does not affect the choice.

## Ask, apply and record

Check each option against project rules and approved wording. Say what decides between the options, mark a recommendation with a reason and offer "None of these". Use `skill://persona-trials` before approval when a candidate changes what someone must do, such as adding an install step. Fix or report trial defects before review. Trial findings inform the comparison but do not settle the choice.

Put the decision, relevant context and options where the recipient can review them in Plannotator. Use `skill://compare-options/references/question-card.md`. Name the decision, options and recommendation beside the review link.

Apply only what the answer approves and verify it in the actual host. If a fact or trial changes an approved choice materially, reopen the decision in Plannotator before applying the changed version. If the answer rejects the options, address what it names and check nearby content for the same problem. Keep what is already approved and leave earlier rounds out of the new review.

Record a lasting decision only in the place that owns it. In a repository with OpenSpec, use the applicable approved OpenSpec workflow, not a direct spec edit based on the card alone. Without OpenSpec, update the repository's existing text rule or decision record. Use the vault item's Notes only for decisions that have no place in its repositories, as `Conventions.md` directs. If no suitable record exists, report that rather than inventing one.

For a lasting rule, record what holds now, where it applies, one exact example and a short reason when needed. Replace an earlier entry on the same subject. Do not record options, review history or guesses.
