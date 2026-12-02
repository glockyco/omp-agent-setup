---
name: finances
description: Run the monthly finance close, import bank statements into YNAB, collect invoices for the tax return, or prepare the Arbeitnehmerveranlagung. Use for finances, YNAB, invoices, the tax return, and reviews of contracts or insurance policies.
---

# Finances

For the monthly close, read `Monthly close` in the README of the private YNAB workspace `~/src/github.com/glockyco/ynab-private` before acting. It explains the steps, where statements and invoices go, and where each invoice comes from.

For the yearly review of contracts, insurance policies and the Pensionskonto, read `Yearly review` in the same README.

Use `tax/<year>.md` for the year's tax tracker and `policy/` for its mapping in that workspace. Use `skill://notes` to consult the `Finances` topic note for plans, decisions and deadlines.

- Ask for bank login approval in the bank app. Leave imported YNAB rows unapproved for review.
- Pass tokens and passwords as files through the `vault` tool and never print them. Sign in to web accounts in the Tern browser.
- Ask whether new payees or one-off transactions of 50 EUR or more are tax-relevant.
- Base deductible shares on measured use, not guesses. Record the method next to the evidence.
