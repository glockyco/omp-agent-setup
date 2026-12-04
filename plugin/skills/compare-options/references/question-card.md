# Plannotator question cards

Ask only for the decision, approval or fact you need from the recipient. Give the current context and what the answer affects. Do not invent options or recommend an answer to a factual question. You do not need the comparison workflow to ask for a fact or for approval of a settled plan.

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

Write the card in a Markdown review file. Use the project's review location or an accessible private location when there is no project file to review. Keep private review files out of public Git history. Link or embed the actual material under review so it opens for the recipient. Open the file with `plannotator`. If Plannotator cannot open, name the file and ask in chat.

Creating a card, receiving comments or getting no answer does not authorize an action. Wait for an explicit answer before doing anything that needs approval. An answer authorizes only the action and scope it names.
