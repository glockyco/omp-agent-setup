---
name: question-cards
description: Ask the person for an approval, a decision or an answer through a Plannotator question card. Use whenever you need their answer, such as before publishing, deploying or sending, or when a choice or fact is theirs, even for a yes-or-no approval.
---

# Plannotator question cards

Ask the person through a card in Plannotator, not in the chat, even for a yes-or-no approval. Plannotator shows the person the material beside the question and brings their answer back to the session.

The person answers from the card, not from the chat, so a card has to stand on its own. Ask only for the decision, approval or fact you need and say what the answer affects. Include what the person needs to answer: the current wording or state, the proposal, the feedback each change addresses, every candidate the decision depends on and, for a visual change, the matching views or a live preview. Before you open the card, read it as someone who hasn't seen the chat. Do not invent options or recommend an answer to a factual question. You do not need the comparison workflow to ask for a fact or for approval of a settled plan.

Ask once for one piece of work. When approving the material leads straight to publishing or applying it, prepare the publication and its dry run first. Then show the material with exactly what will go live, and ask for both in one question. Ask again only if the material or the publication changes after the answer.

Use `:::question-text` when you need an answer in the recipient's own words:

```markdown
:::question-text
Which account should appear on the booking?

The booking record does not name an account.
:::
```

Use `:::question` for a decision or approval. Mark a recommendation and give its reason when the evidence supports one. For an approval, name exactly what action is being authorized and let the recipient decline:

```markdown
:::question
May I save the three entries shown above to Personalwolke?

- [ ] Save the three entries
- [ ] Leave Personalwolke unchanged

Recommended: Save the three entries

Why: Their dates and hours match the booking evidence above.
:::
```

When feedback from someone else leaves the response open, such as a reviewer's critique, first read the parts of the work it concerns. Then give each comment with what the work says now and the directions a response could take, with your recommendation, and ask which direction to take. Draft replacement text once the person has chosen, because finished text for a direction they would reject costs a round and steers the discussion.

When changes answer feedback, put each comment beside the change that answers it. A card that lists the changes and links the feedback elsewhere leaves the person to match them up:

```markdown
:::question
May I apply these changes to the Ashfall zone page?

Your comment: "I can't find the drop rates."
Change: the drop rates move from the last section into the first table.

Your comment: "Night-only spawns look like errors."
Change: night-only spawns get a moon icon and a legend entry.

- [ ] Apply both changes
- [ ] Leave the page unchanged
:::
```

Write the card in a Markdown review file. Use the project's review folder if it has one, otherwise `~/.omp/reviews/`. Keep private review files out of public Git history. Link or embed the actual material under review so it opens for the recipient. Open the file with the `plannotator` tool's `annotate` action, with the file as `target` and `gate` set, and check in its result that the review opened with the card and the material it links. Then tell the person what the review asks and end your turn to wait for the answer. If Plannotator cannot open, name the card file and the decision it holds, and ask in chat.

Creating a card, receiving comments or getting no answer does not authorize an action. Wait for an explicit answer before doing anything that needs approval. An answer authorizes only the action and scope it names.
