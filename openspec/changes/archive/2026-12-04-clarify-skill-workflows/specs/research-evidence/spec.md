## ADDED Requirements

### Requirement: Acquisition prerequisites and source diagnostics

When a required prerequisite is missing, the workflow SHALL stop the affected step without silently weakening the evidence standard. Unaffected work MAY proceed. DOI acquisition SHALL stop on missing Unpaywall configuration or failed lookup. The arXiv-only acquisition path SHALL NOT require Unpaywall identity, and its failure SHALL name only arXiv as an attempted source class.

#### Scenario: An arXiv-only preprint does not return PDF bytes

- **WHEN** acquisition is requested with only an arXiv identifier and the endpoint does not return valid PDF bytes
- **THEN** the helper makes no DOI lookup and reports no PDF via arXiv without naming DOI sources

#### Scenario: A DOI lookup prerequisite is missing

- **WHEN** the DOI acquisition cannot start because the host is missing Unpaywall identity
- **THEN** the workflow requests the host configuration and does not fall back to another source for that acquisition

## MODIFIED Requirements

### Requirement: Explicit service identity

Unpaywall access SHALL require an explicit `UNPAYWALL_EMAIL`; no fabricated default identity is allowed. The skill SHALL direct agents to take the address from the host environment only.

#### Scenario: Unpaywall identity is absent

- **WHEN** the workflow reaches Unpaywall without `UNPAYWALL_EMAIL`
- **THEN** it reports the missing configuration instead of issuing the request

#### Scenario: Agent finds the variable unset

- **WHEN** an agent prepares a DOI acquisition command and the host environment has no `UNPAYWALL_EMAIL`
- **THEN** it does not set the variable in the command
- **AND** it reports the missing host configuration
