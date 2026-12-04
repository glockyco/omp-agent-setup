## ADDED Requirements

### Requirement: Runtime payload contents

Development tools and repository tests SHALL remain outside the manager-installed runtime plugin payload. The payload SHALL include the generated OpenSpec skills and their support files, because consuming repositories rely on it for the workflow.

#### Scenario: Inspect the default package

- **WHEN** a personal marketplace release is installed into a disposable OMP profile
- **THEN** its cached plugin tree contains the declared runtime plugin tree including generated OpenSpec skills and their support files
- **AND** excludes repository-only update automation, development tools, and repository tests

### Requirement: Marketplace delivery

The repository SHALL publish marketplace `glockyco` with plugin `personal` and runtime identity `personal@glockyco`. Its catalog SHALL identify a self-contained plugin payload, an explicit semantic release version, and an LSP configuration contained within that payload. The payload SHALL declare every runtime extension module through its OMP package manifest.

#### Scenario: Document native installation and upgrade

- **WHEN** a maintainer follows the documented runtime delivery procedure
- **THEN** installation uses `omp plugin marketplace add glockyco/omp-agent-setup` followed by `omp plugin install --scope user personal@glockyco`
- **AND** upgrade uses `omp plugin marketplace update glockyco` followed by `omp plugin upgrade --scope user personal@glockyco` and a fresh OMP session
- **AND** runtime installation and publication do not depend on the Nix validation interface or require or expose a Nix plugin package output

#### Scenario: Install the published personal plugin

- **WHEN** the documented user-scoped marketplace installation runs in a fresh OMP profile
- **THEN** OMP lists one enabled personal marketplace release at the advertised version
- **AND** its payload resolves from the plugin manager's installed cache, not a mutable repository checkout

## REMOVED Requirements

### Requirement: Development payload separation

### Requirement: Native marketplace delivery

### Requirement: Short personal policy

### Requirement: Single source for the OpenSpec workflow

### Requirement: Generated adapter freshness

### Requirement: Archived change completeness

### Requirement: Isolated complete release verification

### Requirement: Plain prose rule

### Requirement: Prose rule exemptions

### Requirement: Documentation rule

### Requirement: Native repository hooks

### Requirement: Notes vault skills

### Requirement: Project handoff rule

### Requirement: Handoff line and the places of its facts

### Requirement: Handoff without a matching note

### Requirement: Persona trials skill

### Requirement: Scoped vault runtime state

### Requirement: Compare options skill

### Requirement: Checked recommendations

### Requirement: Elements the reader needs

### Requirement: Open decisions named in chat

### Requirement: References written by people

### Requirement: Options shown in place

### Requirement: Composition checked before showing

### Requirement: Comparison decisions in the notes vault

### Requirement: Earlier decisions as evidence

### Requirement: Rounds after a rejection

### Requirement: Subagents return options

### Requirement: Compare options rule

### Requirement: Follow-up questions in Plannotator

### Requirement: Approved changes to the conventions note

### Requirement: Questions in Plannotator

### Requirement: Checks after a push

### Requirement: Notes hold current decisions

### Requirement: Windows terminal cleanup verifies process exit

### Requirement: Vault commits from either machine

### Requirement: Efficient Windows release ownership queries

### Requirement: One topic per announcement

### Requirement: Current vault decisions

### Requirement: Preserve open todos

### Requirement: Truthful transferred task records

### Requirement: Checks in a fresh Tern session

### Requirement: Mail rule

### Requirement: OpenSpec skill invocations resolve in OMP

### Requirement: OpenSpec workflows do not initialize consumers

### Requirement: OpenSpec skills archive completed changes through the CLI

### Requirement: OpenSpec sync requires strict validation

### Requirement: OpenSpec routing uses the same generated workflow

### Requirement: Short wording comparison

### Requirement: Tern session skill

### Requirement: Vault backup credentials by host

### Requirement: Personal finance skill

### Requirement: Notes and review access boundaries

### Requirement: Cross-host workflow preflight

### Requirement: Evidence before actionable claims

### Requirement: Private previews preserve the artifact

### Requirement: OpenSpec authoring and apply use current evidence

### Requirement: Windows release profile cleanup reaps detached OMP workers
