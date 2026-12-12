---
name: finances
description: Run the personal YNAB monthly close or import bank statements. Use also to collect invoices for the Austrian tax return, prepare the Arbeitnehmerveranlagung, or review personal contracts, insurance policies or the Pensionskonto.
---

# Finances

Use the private `glockyco/ynab-private` checkout, not the neighboring `ynab` repository.

1. Check for an existing checkout in the session's repository or at `~/src/github.com/glockyco/ynab-private` on the current host. Verify that the checkout's root contains `README.md` and `git remote get-url origin` resolves to `github.com/glockyco/ynab-private` over SSH or HTTPS. A matching directory name is not enough.
2. If there is no verified local checkout, check `~/src/github.com/glockyco/ynab-private` on `macbook-pro` over SSH. Follow [the Tern skill](../tern/SKILL.md) when running the workflow on the Mac and use the verified checkout as its working directory. If neither route provides access, report the missing checkout or connection error before acting. Do not clone or substitute the other repository.

Read `Monthly close` in that checkout's README before the monthly close. For the yearly review of contracts, insurance policies and the Pensionskonto, read `Yearly review` in the same README.

Use `tax/<year>.md` for the year's tax tracker and `policy/` for its mapping in that workspace. Use `skill://notes` to consult the `Finances` topic note for plans, decisions and deadlines.

- Get emailed invoices, attachments and login codes through the `mail` server's tools.
- Ask the person to approve bank login in the bank app and to allow a Google Drive reconnection when Drive asks for consent. Sign in to web accounts in the Tern browser. Leave imported YNAB rows unapproved for the person's review.
- Ask whether a new payee or a one-off transaction of 50 EUR or more is tax-relevant.
- Base deductible shares on measured use, not guesses. Record the method next to the evidence.
