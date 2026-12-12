# personal-finances Specification

## Purpose

Guide personal finance workflows without shipping private records or substituting a different workspace for the private finance repository.

## Requirements

### Requirement: Personal finance skill

The plugin SHALL ship a discoverable `finances` skill whose description names the personal monthly close, YNAB imports, tax invoices, Arbeitnehmerveranlagung and reviews of personal contracts, insurance or the Pensionskonto. It SHALL direct agents to the private YNAB workspace for instructions and tax records and to the Finances vault note for plans, decisions and deadlines. The public skill SHALL NOT contain private financial records or credentials.

#### Scenario: Discover the finance workflow

- **WHEN** OMP starts with the manager-installed personal plugin
- **THEN** the `finances` skill is discoverable without the private workspace being present

#### Scenario: Run the monthly close

- **WHEN** the agent is asked to close the month or import bank statements
- **THEN** the skill directs the agent to read the private monthly close instructions before acting
- **AND** it requires the person to approve bank login in the bank app and leaves imported rows unapproved in YNAB
- **AND** it directs web sign-ins to the Tern browser without repeating the `vault` tool's credential delivery instructions

#### Scenario: Prepare tax evidence

- **WHEN** the agent collects invoices or prepares the tax return
- **THEN** the skill points to the year's tax tracker and its policy mapping
- **AND** it requires asking about the tax relevance of new payees or one-off transactions at or above the review threshold
- **AND** it requires measuring use to determine deductible shares and documenting the method alongside the evidence

#### Scenario: Run the yearly review

- **WHEN** the agent needs to review personal contracts, insurance policies or the Pensionskonto
- **THEN** the skill points to the Yearly review section in the private YNAB workspace README

### Requirement: Private finance workspace selection

The finances skill SHALL verify the private checkout's repository identity and direct agents to use the Mac checkout through Tern when no verified local checkout is available.

#### Scenario: The private finance workspace is not on the current host

- **WHEN** there is no verified local checkout of the private finance workspace
- **THEN** the skill directs the agent to verify the Mac checkout before using it through Tern
- **AND** it does not substitute the neighboring YNAB repository
