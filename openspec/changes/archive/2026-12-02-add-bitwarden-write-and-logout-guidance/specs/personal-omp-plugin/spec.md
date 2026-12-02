# Spec Delta

## MODIFIED Requirements

### Requirement: Short personal policy

The plugin SHALL keep its always-applied rules short. Repeated procedures SHALL become one-line pointers to the skill or note that owns them. The personal policy SHALL retain verified checkpoints, task-owned staging, explicit push authorization outside the named private notes backup exception, host-native checks, durable storage and other personal safeguards. It SHALL require verification of website logout. It SHALL NOT route writing to Simplified Technical English.

#### Scenario: Read global policy

- **WHEN** OMP loads the plugin rules
- **THEN** the personal policy does not route technical or scientific writing to an STE skill
- **AND** it requires a commit after each coherent, verified unit of multi-step work
- **AND** it requires task-owned staging and explicit push authorization outside the named notes backup exception
- **AND** it retains host-native verification and points to commit-policy for structured transport and causal bodies instead of repeating the procedure
- **AND** it retains questions in Plannotator, checks after pushes, deliberate todo changes and truthful transferred task records
- **AND** the documentation and plain-prose rules retain their distinct guidance

#### Scenario: Preserve lasting work

- **WHEN** a fresh session loads the manager-installed personal plugin
- **THEN** its personal policy directs work that should outlive the session into its repository, the notes vault or a synced documents folder
- **AND** it forbids storing that work in temporary directories because the system deletes files there

#### Scenario: Verify website logout

- **WHEN** the agent logs out of a website
- **THEN** the personal policy directs it to open the site again and confirm that the login page appears, because some sites ask for confirmation before ending the session

### Requirement: Personal finance skill

The plugin SHALL ship a discoverable `finances` skill for monthly close, YNAB imports, invoice collection, Arbeitnehmerveranlagung and contract or insurance reviews. The skill SHALL direct agents to the private YNAB workspace for operating instructions and tax records and to the Finances vault note for plans, decisions and deadlines. The public skill SHALL NOT contain private financial records or credentials.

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

#### Scenario: Run the yearly review

- **WHEN** the agent needs to review contracts, insurance policies or the Pensionskonto
- **THEN** the skill points to the Yearly review section in the private YNAB workspace README
