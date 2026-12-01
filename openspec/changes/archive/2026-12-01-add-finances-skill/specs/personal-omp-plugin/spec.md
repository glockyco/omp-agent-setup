## ADDED Requirements

### Requirement: Personal finance skill

The plugin SHALL ship a discoverable `finances` skill for monthly close, YNAB imports, invoice collection and Arbeitnehmerveranlagung. The skill SHALL direct agents to the private YNAB workspace for operating instructions and tax records and to the Finances vault note for plans, decisions and deadlines. The public skill SHALL NOT contain private financial records or credentials.

#### Scenario: Discover the finance workflow

- **WHEN** OMP starts with the manager-installed personal plugin
- **THEN** the `finances` skill is discoverable without the private workspace being present

#### Scenario: Run the monthly close

- **WHEN** the agent is asked to close the month or import bank statements
- **THEN** the skill directs the agent to read the private monthly close instructions before acting
- **AND** it requires the person to approve bank login in the bank app and leaves imported rows unapproved in YNAB
- **AND** it directs web sign-ins to the Tern browser and requires tokens and passwords to be passed as vault files without printing them

#### Scenario: Prepare tax evidence

- **WHEN** the agent collects invoices or prepares the tax return
- **THEN** the skill points to the year's tax tracker and its policy mapping
- **AND** it requires asking about the tax relevance of new payees or one-off transactions at or above the review threshold
- **AND** it requires measuring use to determine deductible shares and documenting the method alongside the evidence
